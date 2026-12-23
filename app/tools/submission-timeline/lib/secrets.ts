import { StrKey } from "@stellar/stellar-sdk";

const SEED_PATTERN = /S[A-Z2-7]{55}/;

export function containsSecretKey(value: unknown): boolean {
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (StrKey.isValidEd25519SecretSeed(trimmed) || SEED_PATTERN.test(trimmed)) return true;
    return false;
  }
  if (Array.isArray(value)) return value.some((item) => containsSecretKey(item));
  if (value && typeof value === "object") {
    return Object.values(value as Record<string, unknown>).some((item) => containsSecretKey(item));
  }
  return false;
}

export function rawTextContainsSecret(raw: string): boolean {
  return SEED_PATTERN.test(raw);
}
