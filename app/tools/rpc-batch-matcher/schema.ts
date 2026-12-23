import { parseLog } from "./lib/parse-log";
import type { ParsedInput, RawInput, ToolError } from "./types";

export function validateRpcBatchInput(raw: RawInput): { ok: true; input: ParsedInput } | { ok: false; error: ToolError } {
  const requests = parseLog(raw.requests, "Requests");
  if (!requests.ok) return requests;
  const responses = parseLog(raw.responses, "Responses");
  if (!responses.ok) return responses;
  if (!requests.rows.length && !responses.rows.length) return { ok: false, error: { code: "invalid_input", message: "Requests: paste at least one JSON-RPC request or response." } };
  return { ok: true, input: { requests: requests.rows, responses: responses.rows } };
}
