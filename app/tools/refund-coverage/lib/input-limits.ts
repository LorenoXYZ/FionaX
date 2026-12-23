export const MAX_BYTES = 64 * 1024;
export const MAX_ROWS = 200;
export function hasPrivateMaterial(raw: string): boolean {
  return /\b(?:secret[_ -]?key|private[_ -]?key|seed[_ -]?phrase)\b/i.test(raw) || /\bS[A-Z2-7]{55}\b/.test(raw);
}
