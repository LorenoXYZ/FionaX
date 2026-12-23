import { StrKey } from "@stellar/stellar-sdk";

const SECRET_SEED_SHAPE = /S[A-Z2-7]{55}/i;

/**
 * True when pasted text contains a Stellar secret seed.
 * The matched seed is never returned so callers cannot echo it.
 */
export function containsSecretSeed(raw: string): boolean {
  if (!raw) return false;
  const compact = raw.replace(/\s+/g, "");
  if (SECRET_SEED_SHAPE.test(raw) || SECRET_SEED_SHAPE.test(compact)) return true;

  const tokens = raw.split(/[^A-Za-z0-9]+/).filter(Boolean);
  for (const token of tokens) {
    if (StrKey.isValidEd25519SecretSeed(token) || StrKey.isValidEd25519SecretSeed(token.toUpperCase())) {
      return true;
    }
  }
  return false;
}

export function looksLikeSecretField(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (/^s/i.test(trimmed)) return true;
  return containsSecretSeed(trimmed);
}
