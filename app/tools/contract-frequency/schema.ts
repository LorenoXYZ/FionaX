import {
  FrequencyFailure,
  EFFECT_KINDS,
  type EffectKind,
  type FrequencyInput,
  type FrequencyNetwork,
  type InvocationRecord
} from "./types";
import { MAX_INVOCATIONS, MAX_INPUT_CHARS } from "./lib/limits";
import { rejectsSecretMaterial, startsWithSecretMarker } from "./lib/secrets";
import { isInvocationId, isLedgerId } from "./lib/identity";
import { parseTreeNode } from "./lib/parse-tree";

function fail(
  code: FrequencyFailure["code"],
  field: string,
  message: string
): never {
  throw new FrequencyFailure(code, message, [{ field, message }]);
}

function asNetwork(value: unknown): FrequencyNetwork {
  if (value === "testnet" || value === "mainnet") return value;
  fail("unsupported_variant", "network", "network must be testnet or mainnet.");
}

function asEffect(value: unknown, field: string): EffectKind | null {
  if (value === undefined) return null;
  if (typeof value === "string" && (EFFECT_KINDS as readonly string[]).includes(value)) {
    return value as EffectKind;
  }
  fail("unsupported_variant", field, `${field} must be committed, attempted, or failed.`);
}

/**
 * Bound the paste, reject secrets, then parse a decoded invocation export.
 * Processing is refused before JSON.parse when the text is oversized.
 */
export function validateInput(raw: string): FrequencyInput {
  if (startsWithSecretMarker(raw)) {
    fail("secret_rejected", "$", "Secret keys are rejected and were not stored.");
  }
  if (raw.length > MAX_INPUT_CHARS) {
    fail("too_large", "$", `Input exceeds ${MAX_INPUT_CHARS} characters.`);
  }
  if (rejectsSecretMaterial(raw)) {
    fail("secret_rejected", "$", "Secret keys are rejected and were not stored.");
  }

  const text = raw.trim();
  if (!text) {
    fail("invalid_input", "$", "Paste a decoded invocation export or load the sample.");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    fail("malformed_data", "$", "The paste is not valid JSON.");
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    fail("malformed_data", "$", "The export must be a JSON object.");
  }

  const body = parsed as Record<string, unknown>;
  if (!("network" in body)) {
    fail("invalid_input", "network", "network is required.");
  }
  const network = asNetwork(body.network);

  if (!("invocations" in body)) {
    fail("invalid_input", "invocations", "invocations is required.");
  }
  if (!Array.isArray(body.invocations)) {
    fail("malformed_data", "invocations", "invocations must be an array.");
  }
  if (body.invocations.length > MAX_INVOCATIONS) {
    fail("too_large", "invocations", `invocations exceeds the ${MAX_INVOCATIONS} tree bound.`);
  }

  const seen = new Set<string>();
  const invocations: InvocationRecord[] = body.invocations.map((item, index) => {
    const field = `invocations[${index}]`;
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      fail("malformed_data", field, `${field} must be an object.`);
    }
    const record = item as Record<string, unknown>;
    if (typeof record.id !== "string" || !isInvocationId(record.id)) {
      fail("invalid_input", `${field}.id`, `${field}.id must be 1 to 64 letters, digits, dots, underscores, or hyphens.`);
    }
    if (seen.has(record.id)) {
      fail("invalid_input", `${field}.id`, `${field}.id is duplicated.`);
    }
    seen.add(record.id);

    if (typeof record.ledger === "number") {
      fail("malformed_data", `${field}.ledger`, `${field}.ledger must stay a string so the integer is exact.`);
    }
    if (record.ledger !== undefined && (typeof record.ledger !== "string" || !isLedgerId(record.ledger))) {
      fail("malformed_data", `${field}.ledger`, `${field}.ledger must be a decimal integer string.`);
    }

    const effect = asEffect(record.effect, `${field}.effect`);
    if (!("root" in record)) {
      fail("invalid_input", `${field}.root`, `${field}.root is required.`);
    }
    const root = parseTreeNode(record.root, `${field}.root`, { nodes: 0 });
    return {
      id: record.id,
      ledger: typeof record.ledger === "string" ? record.ledger : "",
      effect,
      root,
      index
    };
  });

  return { network, invocations };
}
