import { hasSensitiveKey, inputGuard, MAX_ROWS } from "./input-guards";
import type { RpcRow, ToolError } from "../types";

type ParseResult = { ok: true; rows: RpcRow[] } | { ok: false; error: ToolError };
const fail = (message: string): ParseResult => ({ ok: false, error: { code: "invalid_input", message } });

export function parseLog(text: string, field: "Requests" | "Responses"): ParseResult {
  const guard = inputGuard(text, field);
  if (guard) return { ok: false, error: guard };
  if (!text.trim()) return { ok: true, rows: [] };
  let entries: { value: unknown; row: string }[];
  try {
    const parsed: unknown = JSON.parse(text);
    entries = Array.isArray(parsed) ? parsed.map((value, index) => ({ value, row: `${field} item ${index + 1}` })) : [{ value: parsed, row: `${field} item 1` }];
  } catch {
    entries = [];
    for (const [index, line] of text.split(/\r?\n/).entries()) {
      if (!line.trim()) continue;
      try { entries.push({ value: JSON.parse(line), row: `${field} line ${index + 1}` }); }
      catch { return fail(`${field} line ${index + 1}: expected a JSON object. For a batch, use one JSON array.`); }
    }
  }
  if (entries.length > MAX_ROWS) return { ok: false, error: { code: "too_large", message: `${field}: maximum ${MAX_ROWS} rows.` } };
  const rows: RpcRow[] = [];
  for (const { value, row } of entries) {
    if (!value || typeof value !== "object" || Array.isArray(value)) return fail(`${row}: expected a JSON-RPC object.`);
    if (hasSensitiveKey(value)) return { ok: false, error: { code: "sensitive_input", message: `${row}: remove sensitive fields before continuing.` } };
    const item = value as Record<string, unknown>;
    if (item.jsonrpc !== "2.0") return fail(`${row}.jsonrpc: expected "2.0".`);
    const hasId = Object.hasOwn(item, "id");
    if (hasId && item.id !== null && typeof item.id !== "string" && !(typeof item.id === "number" && Number.isSafeInteger(item.id))) return fail(`${row}.id: expected a string, safe integer${field === "Responses" ? ", or null" : ""}.`);
    if (field === "Requests") {
      if (typeof item.method !== "string" || !item.method.trim()) return fail(`${row}.method: expected a nonempty method name.`);
      if (item.id === null) return fail(`${row}.id: null is reserved for uncorrelated responses; omit id for a notification.`);
      if (Object.hasOwn(item, "result") || Object.hasOwn(item, "error")) return fail(`${row}: requests cannot contain result or error.`);
      rows.push({ row, id: hasId ? item.id as string | number : undefined, method: item.method });
    } else {
      if (!hasId) return fail(`${row}.id: responses must include an id (null is allowed for an uncorrelated error).`);
      if (Object.hasOwn(item, "method")) return fail(`${row}.method: responses must not contain a method.`);
      const hasResult = Object.hasOwn(item, "result");
      const hasError = Object.hasOwn(item, "error");
      if (hasResult === hasError) return fail(`${row}: expected exactly one of result or error.`);
      if (hasError && (!item.error || typeof item.error !== "object" || Array.isArray(item.error) || typeof (item.error as Record<string, unknown>).code !== "number" || typeof (item.error as Record<string, unknown>).message !== "string")) return fail(`${row}.error: expected an object with numeric code and string message.`);
      rows.push({ row, id: item.id as string | number | null, outcome: hasResult ? "success" : "error", hasResult });
    }
  }
  return { ok: true, rows };
}
