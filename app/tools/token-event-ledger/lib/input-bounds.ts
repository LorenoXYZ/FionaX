export const MAX_CHARACTERS = 80_000;
export const MAX_EVENTS = 200;
export const MAX_EVENT_ID_LENGTH = 128;

export function exceedsCharacterLimit(raw: string): boolean {
  return raw.length > MAX_CHARACTERS;
}

export function exceedsEventLimit(count: number): boolean {
  return count > MAX_EVENTS;
}
