import type { Input, Observation, Source, ToolError } from "./types";

export const MAX_CHARACTERS = 128_000;
export const MAX_ROWS = 200;
type Validation = { ok: true; input: Input } | { ok: false; error: ToolError };
class InputError extends Error {}
function fail(path: string, guidance: string): never { throw new InputError(`${path}: ${guidance}`); }
function record(value: unknown, path: string): Record<string, unknown> {
  if (value === null || typeof value !== "object" || Array.isArray(value)) fail(path, "expected an object");
  return value as Record<string, unknown>;
}
function positiveInteger(value: unknown, path: string, min: number, max: number): number {
  if (typeof value !== "number" || !Number.isInteger(value) || value < min || value > max) fail(path, `enter an integer from ${min} to ${max}`);
  return value;
}
function ledger(value: unknown, path: string): bigint {
  if (typeof value === "number") {
    if (!Number.isSafeInteger(value) || value < 0) fail(path, "use a nonnegative integer string for exact values");
    return BigInt(value);
  }
  if (typeof value !== "string" || !/^(0|[1-9][0-9]*)$/.test(value) || value.length > 30) fail(path, "use a nonnegative decimal integer string");
  return BigInt(value);
}
function timestamp(value: unknown, path: string): { text: string; ms: number } {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(value)) fail(path, "use an ISO 8601 UTC timestamp, such as 2026-01-01T00:00:00Z");
  const ms = Date.parse(value);
  if (!Number.isFinite(ms) || new Date(ms).toISOString().slice(0, 19) !== value.slice(0, 19)) fail(path, "enter a real UTC date and time");
  return { text: value, ms };
}
function observations(value: unknown, source: Source): Observation[] {
  if (!Array.isArray(value)) fail(source, "expected an array of observations");
  if (value.length > MAX_ROWS) fail(source, `use at most ${MAX_ROWS} rows`);
  return value.map((raw, index) => {
    const path = `${source}[${index + 1}]`;
    const item = record(raw, path);
    if (typeof item.network !== "string" || !/^[A-Za-z0-9 _:-]{1,80}$/.test(item.network) || item.network.trim() !== item.network) fail(`${path}.network`, "enter a network name (1–80 plain characters); spelling must match on both sides");
    const at = timestamp(item.observed_at, `${path}.observed_at`);
    const field = source === "horizon" ? "history_latest_ledger" : "ledger";
    return { source, row: index + 1, network: item.network, observedAt: at.text, timeMs: at.ms, ledger: ledger(item[field], `${path}.${field}`) };
  });
}
function containsSensitive(value: unknown): boolean {
  if (typeof value === "string") return /S[A-Z2-7]{55}(?![A-Z2-7])/i.test(value);
  if (Array.isArray(value)) return value.some(containsSensitive);
  if (value && typeof value === "object") return Object.entries(value).some(([key, item]) =>
    /^(secret|secret_key|private_key|seed|seed_phrase|mnemonic)$/i.test(key) || containsSensitive(item));
  return false;
}
export function validateIngestionLagInput(raw: string): Validation {
  if (raw.length > MAX_CHARACTERS) return { ok: false, error: { code: "too_large", message: `Input exceeds ${MAX_CHARACTERS.toLocaleString("en-US")} characters.` } };
  if (!raw.trim()) return { ok: false, error: { code: "invalid_input", message: "Paste a JSON object with horizon and tip arrays." } };
  if (/S[A-Z2-7]{55}(?![A-Z2-7])/i.test(raw) || /["'](?:secret(?:_key)?|private_key|seed_phrase|mnemonic)["']\s*:/i.test(raw)) return { ok: false, error: { code: "invalid_input", message: "Secret keys and seed phrases are not accepted. Remove them before importing." } };
  let parsed: unknown;
  try { parsed = JSON.parse(raw); } catch { return { ok: false, error: { code: "invalid_input", message: "Input: enter valid JSON. Check quotes and trailing commas." } }; }
  try {
    if (containsSensitive(parsed)) fail("input", "secret keys and seed phrases are not accepted");
    const obj = record(parsed, "input");
    return { ok: true, input: {
      horizon: observations(obj.horizon, "horizon"),
      tip: observations(obj.tip, "tip"),
      toleranceSeconds: positiveInteger(obj.tolerance_seconds, "tolerance_seconds", 0, 3600),
      maxGapSeconds: positiveInteger(obj.max_gap_seconds, "max_gap_seconds", 1, 86400),
      thresholdLedgers: ledger(obj.threshold_ledgers, "threshold_ledgers")
    } };
  } catch (error) {
    return { ok: false, error: { code: "invalid_input", message: error instanceof Error ? error.message : "Input is invalid." } };
  }
}
