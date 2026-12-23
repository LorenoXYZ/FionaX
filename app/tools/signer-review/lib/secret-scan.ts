const SECRET_SEED = /S[A-Z2-7]{55}/;

/** Return true when a pasted document contains a Stellar secret-seed shape. */
export function containsSecretSeed(raw: string): boolean {
  return SECRET_SEED.test(raw);
}

/** Reject any later string field that still looks like a secret seed. */
export function isSecretSeed(value: string): boolean {
  return /^S[A-Z2-7]{55}$/.test(value.trim());
}
