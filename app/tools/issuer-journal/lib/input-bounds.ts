export const MAX_ROWS = 100;
export const MAX_CHARACTERS = 256_000;

export function exceedsCharacterBound(raw: string): boolean {
  return raw.length > MAX_CHARACTERS;
}

export function exceedsRowBound(count: number): boolean {
  return count > MAX_ROWS;
}
