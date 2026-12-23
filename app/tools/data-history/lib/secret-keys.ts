import { StrKey } from "@stellar/stellar-sdk";
import type { FieldError } from "../types";

const SECRET_FIELD = /^(secret|seed|secretseed|secret_seed|privatekey|private_key|mnemonic|recovery)$/i;
const SEED_PATTERN = /\bS[A-Z2-7]{55}\b/;

function fieldError(): FieldError {
  return {
    code: "secret_rejected",
    field: "input",
    message: "Secret seeds and secret-bearing fields are not accepted. Paste public records only."
  };
}

/** Scan the raw paste before parsing so a secret never becomes a logged object. */
export function rejectSecretsInRaw(raw: string): FieldError | null {
  if (SEED_PATTERN.test(raw) || StrKey.isValidEd25519SecretSeed(raw.trim())) {
    return fieldError();
  }
  return null;
}

/** Walk parsed JSON for secret field names and seed-shaped strings. */
export function rejectSecretsInValue(value: unknown, path = "input"): FieldError | null {
  if (typeof value === "string") {
    if (StrKey.isValidEd25519SecretSeed(value) || SEED_PATTERN.test(value)) {
      return { ...fieldError(), field: path };
    }
    return null;
  }
  if (!value || typeof value !== "object") return null;
  if (Array.isArray(value)) {
    for (let index = 0; index < value.length; index += 1) {
      const nested = rejectSecretsInValue(value[index], `${path}[${index}]`);
      if (nested) return nested;
    }
    return null;
  }
  for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
    if (SECRET_FIELD.test(key)) {
      return { ...fieldError(), field: `${path}.${key}` };
    }
    const found = rejectSecretsInValue(nested, `${path}.${key}`);
    if (found) return found;
  }
  return null;
}
