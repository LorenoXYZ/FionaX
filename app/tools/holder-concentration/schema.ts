import { copy } from "@/app/tools/holder-concentration/copy";
import { extractEnvelope } from "@/app/tools/holder-concentration/lib/envelope";
import { toolError } from "@/app/tools/holder-concentration/lib/holderConcentration.errors";
import { DEFAULT_TOP_N, MAX_CHARACTERS, MAX_ROWS, MAX_TOP_N, MIN_TOP_N } from "@/app/tools/holder-concentration/lib/limits";
import { containsSecretSeed } from "@/app/tools/holder-concentration/lib/secret-scan";
import type { HolderConcentrationError, HolderConcentrationInput } from "@/app/tools/holder-concentration/types";

export type HolderConcentrationValidation =
  | { ok: true; input: HolderConcentrationInput }
  | { ok: false; error: HolderConcentrationError };

function parseTopN(raw: string): { ok: true; topN: number } | { ok: false; error: HolderConcentrationError } {
  const value = raw.trim() === "" ? String(DEFAULT_TOP_N) : raw.trim();
  if (!/^[0-9]+$/.test(value)) {
    return { ok: false, error: toolError("invalid_input", [{ field: "topN", message: "Top-N must be a whole number." }]) };
  }
  const topN = Number(value);
  if (topN < MIN_TOP_N || topN > MAX_TOP_N) {
    return {
      ok: false,
      error: toolError("invalid_input", [{ field: "topN", message: `Top-N must be between ${MIN_TOP_N} and ${MAX_TOP_N}.` }])
    };
  }
  return { ok: true, topN };
}

export function validateHolderConcentrationInput(raw: string, topNRaw = String(DEFAULT_TOP_N)): HolderConcentrationValidation {
  if (raw.length > MAX_CHARACTERS) {
    return { ok: false, error: toolError("too_large") };
  }
  if (!raw.trim()) {
    return { ok: false, error: toolError("invalid_input") };
  }
  if (containsSecretSeed(raw)) {
    return { ok: false, error: toolError("secret_rejected") };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, error: toolError("malformed_data") };
  }

  const envelope = extractEnvelope(parsed);
  if (!envelope.ok) {
    return { ok: false, error: toolError("unsupported_variant", [{ field: "snapshot", message: envelope.message }]) };
  }
  if (envelope.envelope.records.length > MAX_ROWS) {
    return { ok: false, error: toolError("too_large", [{ field: "records", message: copy.errors.too_large }]) };
  }

  const topN = parseTopN(topNRaw);
  if (!topN.ok) return topN;

  return { ok: true, input: { envelope: envelope.envelope, topN: topN.topN } };
}
