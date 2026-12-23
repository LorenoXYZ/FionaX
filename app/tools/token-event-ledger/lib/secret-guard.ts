const SECRET_SEED = /^S[A-Z2-7]{55}$/;
const SECRET_TOKEN = /(?:^|[^A-Z2-7])(S[A-Z2-7]{55})(?:[^A-Z2-7]|$)/;

export function containsSecretKey(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("S")) {
    const firstToken = trimmed.split(/\s+/, 1)[0] ?? "";
    if (SECRET_SEED.test(firstToken) || firstToken.startsWith("S")) return true;
  }
  return SECRET_TOKEN.test(raw) || SECRET_SEED.test(trimmed);
}
