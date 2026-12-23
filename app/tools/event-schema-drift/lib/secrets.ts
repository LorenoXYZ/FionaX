const SECRET_SEED = /S[A-Z2-7]{55}/;

export function containsSecretKey(raw: string): boolean {
  return SECRET_SEED.test(raw);
}

export function rejectSecrets(raw: string): boolean {
  return containsSecretKey(raw);
}
