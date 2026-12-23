import { describe, expect, it } from "vitest";
import { validateRpcBatchInput } from "@/app/tools/rpc-batch-matcher/schema";
import { MAX_ROWS } from "@/app/tools/rpc-batch-matcher/lib/input-guards";
import { malformed } from "./fixtures/malformed.fixture";
const req = (rest: string) => ({ requests: rest, responses: "" });
describe("schema", () => {
  it("gives row and field for malformed input", () => { const result = validateRpcBatchInput(malformed); expect(result.ok).toBe(false); if (!result.ok) expect(result.error.message).toContain("Requests line 1"); });
  it("rejects unsafe integers without rounding", () => { const result = validateRpcBatchInput(req('{"jsonrpc":"2.0","id":9007199254740993,"method":"x"}')); expect(result.ok).toBe(false); if (!result.ok) expect(result.error.message).toContain("9007199254740993"); });
  it("rejects unsafe exponential integers", () => { expect(validateRpcBatchInput(req('{"jsonrpc":"2.0","id":1e20,"method":"x"}')).ok).toBe(false); });
  it("rejects sensitive data", () => { const result = validateRpcBatchInput(req('{"jsonrpc":"2.0","method":"x","params":{"private_key":"nope"}}')); expect(result.ok).toBe(false); if (!result.ok) expect(result.error.code).toBe("sensitive_input"); });
  it("bounds rows", () => { const row = { jsonrpc: "2.0", method: "x" }; const result = validateRpcBatchInput(req(JSON.stringify(Array(MAX_ROWS + 1).fill(row)))); expect(result.ok).toBe(false); });
  it("accepts NDJSON and reports a later line", () => { const result = validateRpcBatchInput(req('{"jsonrpc":"2.0","method":"x"}\n{"jsonrpc":"2.0","method":1}')); expect(result.ok).toBe(false); if (!result.ok) expect(result.error.message).toContain("Requests line 2.method"); });
  it("distinguishes invalid input from a valid notification-only log", () => { expect(validateRpcBatchInput(req(" ")).ok).toBe(false); expect(validateRpcBatchInput(req('{"jsonrpc":"2.0","method":"x"}')).ok).toBe(true); });
});
