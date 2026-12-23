import type { RedactionRequest, RedactionResult, ToolError } from "../types";
import { selectFields } from "./field-selection";
import { stringifyLosslessJson } from "./lossless-json";
export function createMaskingMap(input: RedactionRequest): { ok: true; result: RedactionResult } | { ok: false; error: ToolError } {
  const selected = selectFields(input);
  const missing = input.fields.filter((path) => !selected.foundPaths.has(path));
  if (missing.length) return { ok: false, error: { code: "incomplete_evidence", field: "Additional fields", message: `No value found at ${missing.join(", ")}. Check the path and preview again.` } };
  if (selected.preserved.some((path) => input.fields.includes(path))) return { ok: false, error: { code: "invalid_input", field: "Additional fields", message: "Asset issuers and network identity cannot be selected for masking." } };
  if (!selected.findings.length) return { ok: false, error: { code: "empty_result", message: "No redactions were found. Add a path or check the fixture." } };
  return { ok: true, result: { output: stringifyLosslessJson(selected.document, input.integers), findings: selected.findings, count: selected.findings.length } };
}
