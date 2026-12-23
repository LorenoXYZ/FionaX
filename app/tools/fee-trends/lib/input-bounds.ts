export const MAX_CHARACTERS = 256_000;
export const MAX_SNAPSHOTS = 100;

export function exceedsCharacterLimit(raw: string): boolean {
  return raw.length > MAX_CHARACTERS;
}

export function exceedsSnapshotLimit(count: number): boolean {
  return count > MAX_SNAPSHOTS;
}
