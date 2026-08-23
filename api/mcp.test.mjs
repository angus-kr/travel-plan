import assert from "node:assert/strict";
import test from "node:test";
import handler from "./mcp.js";

function response() {
  return {
    statusCode: 200,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
    send(body) { this.body = body; return this; },
    end() { this.ended = true; return this; },
  };
}

test("advertises the current MCP protocol and both tools", async () => {
  const init = response();
  await handler({ method: "POST", body: { method: "initialize", id: 1 } }, init);
  assert.equal(init.statusCode, 200);
  assert.equal(init.body.result.protocolVersion, "2025-06-18");

  const tools = response();
  await handler({ method: "POST", body: { method: "tools/list", id: 2 } }, tools);
  assert.deepEqual(tools.body.result.tools.map((tool) => tool.name), ["search_places", "create_travel_plan"]);
});
