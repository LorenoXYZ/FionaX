const SECRET_SEED = /S[A-Z2-7]{55}/;

/** Detect Stellar secret-seed shaped text before JSON parsing. */
export function containsSecretSeed(raw: string): boolean {
  return SECRET_SEED.test(raw);
}
