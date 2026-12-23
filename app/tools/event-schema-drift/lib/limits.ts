export const MAX_INPUT_CHARS = 80_000;
export const MAX_EVENTS_PER_WINDOW = 200;
export const MAX_TOTAL_EVENTS = 400;
export const MAX_TOPICS = 8;
export const MAX_NESTING = 8;
export const MAX_MAP_ENTRIES = 32;
export const MAX_VEC_ITEMS = 32;
export const MAX_SIGNATURE_LENGTH = 512;
export const MAX_SYMBOL_LENGTH = 32;
export const MAX_STRING_LENGTH = 256;
export const MAX_BYTES_HEX = 256;
export const MAX_EVENT_ID_LENGTH = 64;
export const LEDGER_MIN = 1n;
export const LEDGER_MAX = 4_294_967_295n;

export const LIMITS_COPY = {
  chars: `${MAX_INPUT_CHARS} characters`,
  events: `${MAX_EVENTS_PER_WINDOW} events per window`,
  topics: `${MAX_TOPICS} topics`,
  nesting: `${MAX_NESTING} nested levels`,
  map: `${MAX_MAP_ENTRIES} map entries`,
  vec: `${MAX_VEC_ITEMS} vector items`,
  signature: `${MAX_SIGNATURE_LENGTH} signature characters`
};
