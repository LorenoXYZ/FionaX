import { parseExactJson } from "./lib/exact-json";
import { boundRawInput } from "./lib/input-bounds";
import { rejectSecretsInRaw, rejectSecretsInValue } from "./lib/secret-keys";
import type { FieldError } from "./types";

export type SchemaResult = { ok: true; document: Record<string, unknown> } | { ok: false; errors: FieldError[] };

/**
 * Bound the paste, reject secrets, then parse JSON with exact integers.
 * Field-level manage_data checks happen after this gate.
 */
export function validateDataHistoryInput(raw: string): SchemaResult {
  if (!raw.trim()) {
    return { ok: false, errors: [{ code: "invalid_input", field: "input", message: "Paste a JSON document first." }] };
  }
  const bound = boundRawInput(raw);
  if (bound) return { ok: false, errors: [bound] };
  const secret = rejectSecretsInRaw(raw);
  if (secret) return { ok: false, errors: [secret] };

  let parsed: unknown;
  try {
    parsed = parseExactJson(raw);
  } catch {
    return { ok: false, errors: [{ code: "malformed_data", field: "input", message: "Paste valid JSON." }] };
  }

  const nestedSecret = rejectSecretsInValue(parsed);
  if (nestedSecret) return { ok: false, errors: [nestedSecret] };
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return { ok: false, errors: [{ code: "invalid_input", field: "input", message: "The document must be a JSON object." }] };
  }
  return { ok: true, document: parsed as Record<string, unknown> };
}
