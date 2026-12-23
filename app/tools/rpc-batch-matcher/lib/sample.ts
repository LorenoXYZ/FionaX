import type { RawInput } from "../types";
/** Synthetic example: 7 and "7" are separate calls; missing getFeeStats stays unresolved. */
export const sample: RawInput = {
  requests: JSON.stringify([
    { jsonrpc: "2.0", id: 7, method: "getHealth" },
    { jsonrpc: "2.0", id: "7", method: "getLatestLedger" },
    { jsonrpc: "2.0", method: "notify" },
    { jsonrpc: "2.0", id: 8, method: "getFeeStats" }
  ], null, 2),
  responses: JSON.stringify([
    { jsonrpc: "2.0", id: "7", error: { code: -32000, message: "Unavailable" } },
    { jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } },
    { jsonrpc: "2.0", id: 7, result: { status: "healthy" } }
  ], null, 2)
};
