import { StrKey } from "@stellar/stellar-sdk";

const SECRET_SEED_SHAPE = /S[A-Z2-7]{55}/;

/**
 * Return true when the text contains a Stellar secret-seed shape.
 * Matching values are never returned to callers.
 */
export function containsSecretSeed(raw: string): boolean {
  if (SECRET_SEED_SHAPE.test(raw)) return true;
  const tokens = raw.split(/[^A-Z2-7]+/);
  return tokens.some((token) => token.length === 56 && StrKey.isValidEd25519SecretSeed(token));
}

/** Accept only checksum-valid Ed25519 public account IDs. */
export function isPublicAccountId(value: string): boolean {
  return StrKey.isValidEd25519PublicKey(value);
}
