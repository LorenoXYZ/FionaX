import { StrKey } from "@stellar/stellar-sdk";

const SECRET_SEED_TOKEN = /(?:^|[^A-Z2-7])(S[A-Z2-7]{55})(?:[^A-Z2-7]|$)/i;

/**
 * True when raw text contains a Stellar secret seed as its own token.
 * Substrings of public G… or muxed M… addresses are ignored.
 * The matched seed is never returned, so callers cannot echo it.
 */
export function containsSecretSeed(raw: string): boolean {
  const tokens = raw.split(/[^A-Z2-7]+/i);
  if (tokens.some((token) => token.length === 56 && (token[0] === "S" || token[0] === "s") && StrKey.isValidEd25519SecretSeed(token))) {
    return true;
  }
  return SECRET_SEED_TOKEN.test(raw);
}
