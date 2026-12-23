import type { RedactionRequest, ToolError } from "./types";
import { parseLosslessJson } from "./lib/lossless-json";
import { parseFieldPaths } from "./lib/field-paths";
import { inspectBoundary } from "./lib/inspect-boundary";
export type Validation = { ok: true; input: RedactionRequest } | { ok: false; error: ToolError };
export function validateFixtureInput(raw: string, paths: string): Validation {
  if (!raw.trim()) return { ok: false, error: { code: "invalid_input", field: "Horizon JSON", message: "Paste a JSON object or load the sample." } };
  if (new TextEncoder().encode(raw).length > 100_000) return { ok: false, error: { code: "invalid_input", field: "Horizon JSON", message: "Input exceeds the 100 KB limit." } };
  const selected = parseFieldPaths(paths);
  if (!selected.ok) return { ok: false, error: selected.error };
  const parsed = parseLosslessJson(raw);
  if (!parsed.ok) return { ok: false, error: parsed.error };
  const boundary = inspectBoundary(parsed.value);
  if (boundary) return { ok: false, error: boundary };
  if (!parsed.value || Array.isArray(parsed.value) || typeof parsed.value !== "object") return { ok: false, error: { code: "invalid_input", field: "Horizon JSON", message: "The root must be a Horizon JSON object." } };
  return { ok: true, input: { document: parsed.value, fields: selected.paths, integers: parsed.integers } };
}
