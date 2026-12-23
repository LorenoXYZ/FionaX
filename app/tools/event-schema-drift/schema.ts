import { fail } from "./lib/eventSchemaDrift.errors";
import { readWindow } from "./lib/ledger-window";
import { MAX_INPUT_CHARS, MAX_TOTAL_EVENTS } from "./lib/limits";
import { rejectSecrets } from "./lib/secrets";
import type { DriftInput, NetworkName } from "./types";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readNetwork(value: unknown): NetworkName {
  if (value === undefined) return "testnet";
  if (value === "testnet" || value === "mainnet" || value === "futurenet") return value;
  fail("invalid_input", "network must be testnet, mainnet, or futurenet.", [
    { path: "network", message: "Supported networks are testnet, mainnet, and futurenet." }
  ]);
}

export function validateDriftInput(raw: string): DriftInput {
  if (rejectSecrets(raw)) {
    fail("secret_rejected", "A secret key was rejected and was not stored or repeated.", [
      { path: "$", message: "Remove secret keys before comparing event shapes." }
    ]);
  }
  if (raw.length > MAX_INPUT_CHARS) {
    fail("too_large", `The paste exceeds ${MAX_INPUT_CHARS} characters.`, [
      { path: "$", message: `Input is limited to ${MAX_INPUT_CHARS} characters before parsing.` }
    ]);
  }
  const text = raw.trim();
  if (!text) {
    fail("invalid_input", "Paste decoded event windows or load the sample.", [
      { path: "$", message: "An empty box is not a comparison." }
    ]);
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    fail("malformed_data", "The paste is not JSON.", [{ path: "$", message: "Expected one JSON object." }]);
  }
  if (!isRecord(parsed)) {
    fail("malformed_data", "The paste must be one JSON object.", [
      { path: "$", message: "Expected an object with baseline and comparison windows." }
    ]);
  }
  const baseline = readWindow(parsed.baseline, "baseline");
  const comparison = readWindow(parsed.comparison, "comparison");
  if (baseline.events.length + comparison.events.length > MAX_TOTAL_EVENTS) {
    fail("too_large", `The paste exceeds ${MAX_TOTAL_EVENTS} event rows.`, [
      { path: "$", message: `At most ${MAX_TOTAL_EVENTS} event rows are accepted.` }
    ]);
  }
  return { network: readNetwork(parsed.network), baseline, comparison };
}
