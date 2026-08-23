import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";
import mcp from "./api/mcp.js";

const root = join(process.cwd(), "dist");
const mime = {
  ".css": "text/css; charset=utf-8", ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon",
};

function response(res) {
  return {
    status(code) { res.statusCode = code; return this; },
    json(value) { res.setHeader("content-type", "application/json"); res.end(JSON.stringify(value)); },
    send(value) { res.end(value); },
    end() { res.end(); },
  };
}

createServer(async (req, res) => {
  if (req.url === "/mcp" || req.url === "/api/mcp") {
    let raw = "";
    for await (const chunk of req) raw += chunk;
    try {
      await mcp({ method: req.method, body: raw ? JSON.parse(raw) : {} }, response(res));
    } catch (error) {
      res.statusCode = 400;
      res.setHeader("content-type", "application/json");
      res.end(JSON.stringify({ error: error.message }));
    }
    return;
  }

  const pathname = decodeURIComponent((req.url || "/").split("?")[0]);
  const candidate = normalize(join(root, pathname === "/" ? "index.html" : pathname));
  const path = candidate.startsWith(root) && existsSync(candidate) && statSync(candidate).isFile()
    ? candidate : join(root, "index.html");
  res.setHeader("content-type", mime[extname(path)] || "application/octet-stream");
  createReadStream(path).pipe(res);
}).listen(process.env.PORT || 4100, "127.0.0.1", () => {
  console.log(`travel-plan listening on ${process.env.PORT || 4100}`);
});
