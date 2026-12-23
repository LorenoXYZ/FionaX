import { StrKey } from "@stellar/stellar-sdk";
import type { FieldError } from "../types";

export function validateAccountId(value: unknown, field: string, row?: number): { ok: true; accountId: string } | { ok: false; error: FieldError } {
  if (typeof value !== "string" || !value.trim()) {
    return { ok: false, error: { code: "invalid_input", field, row, message: `${field} must be a public G… account ID.` } };
  }
  const accountId = value.trim();
  if (StrKey.isValidEd25519SecretSeed(accountId)) {
    return { ok: false, error: { code: "secret_rejected", field, row, message: "Secret seeds are not accepted." } };
  }
  if (!StrKey.isValidEd25519PublicKey(accountId)) {
    return { ok: false, error: { code: "malformed_data", field, row, message: `${field} is not a valid Ed25519 public key.` } };
  }
  return { ok: true, accountId };
}
