const SECRET_SEED = /^S[A-Z2-7]{55}$/;

/** True when the pasted text starts with a Stellar secret seed marker. */
export function startsWithSecretMarker(raw: string): boolean {
  return raw.trimStart().startsWith("S");
}

/** True when any Stellar secret seed token appears in the pasted text. */
export function containsSecretSeed(raw: string): boolean {
  return raw.split(/[^A-Z2-7]+/).some((token) => SECRET_SEED.test(token));
}

export function rejectsSecretMaterial(raw: string): boolean {
  return startsWithSecretMarker(raw) || containsSecretSeed(raw);
}
