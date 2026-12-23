import { describe, expect, it } from "vitest";
import { validateRpcBatchInput } from "@/app/tools/rpc-batch-matcher/schema";
import { matchResponses } from "@/app/tools/rpc-batch-matcher/lib/response-matches";
import { normal } from "./fixtures/normal.fixture";
import { boundary } from "./fixtures/boundary.fixture";
import { incomplete } from "./fixtures/incomplete.fixture";
const run = (raw: { requests: string; responses: string }) => { const parsed = validateRpcBatchInput(raw); if (!parsed.ok) throw new Error(parsed.error.message); return matchResponses(parsed.input); };
describe("response matching", () => {
  it("matches out of order replies and distinguishes 7 from string 7, notification, and null-ID error", () => {
    const result = run(normal);
    expect(result.summaries).toEqual([
      { method: "getFeeStats", success: 0, error: 0, unresolved: 1, duplicate: 0 },
      { method: "getHealth", success: 1, error: 0, unresolved: 0, duplicate: 0 },
      { method: "getLatestLedger", success: 0, error: 1, unresolved: 0, duplicate: 0 },
      { method: "notify", success: 0, error: 0, unresolved: 0, duplicate: 0 }
    ]);
    expect(result.notifications).toBe(1);
    expect(result.uncorrelated).toBe(1);
    expect(result.state).toBe("incomplete");
  });
  it("matches typed IDs independently", () => {
    expect(run(boundary).summaries.map(row => row.success)).toEqual([1, 1]);
  });
  it("isolates duplicate requests and an uncorrelated error", () => {
    const result = run(incomplete);
    expect(result.summaries.map(row => [row.method, row.duplicate, row.success, row.unresolved])).toEqual([["getFeeStats", 1, 0, 0], ["getHealth", 1, 0, 0]]);
    expect(result.duplicateIds).toBe(1);
    expect(result.uncorrelated).toBe(1);
  });
  it("isolates duplicate responses and reports unknown IDs", () => {
    const result = run({ requests: '{"jsonrpc":"2.0","id":1,"method":"getHealth"}', responses: '[{"jsonrpc":"2.0","id":1,"result":true},{"jsonrpc":"2.0","id":1,"result":false},{"jsonrpc":"2.0","id":2,"result":true}]' });
    expect(result.summaries[0].duplicate).toBe(1);
    expect(result.summaries[0].success).toBe(0);
    expect(result.uncorrelated).toBe(1);
  });
  it("isolates repeated unknown response IDs", () => {
    const result = run({ requests: '{"jsonrpc":"2.0","method":"notify"}', responses: '[{"jsonrpc":"2.0","id":9,"result":true},{"jsonrpc":"2.0","id":9,"result":false}]' });
    expect(result.duplicateIds).toBe(1);
    expect(result.uncorrelated).toBe(0);
    expect(result.state).toBe("incomplete");
  });
});
