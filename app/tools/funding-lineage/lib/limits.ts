/** Maximum pasted characters inspected before JSON parsing. */
export const MAX_INPUT_CHARS = 128_000;

/** Maximum create_account rows accepted in one paste. */
export const MAX_OPERATIONS = 100;

/** Maximum distinct accounts accepted in the bounded working set. */
export const MAX_ACCOUNTS = 50;

/** Maximum declared root accounts. */
export const MAX_ROOTS = 20;

/** Signed 64-bit stroop ceiling used by classic Stellar amounts. */
export const MAX_STROOPS = 9_223_372_036_854_775_807n;
