/** Maximum characters accepted before JSON parsing starts. */
export const MAX_INPUT_CHARS = 200_000;

/** Maximum payment records processed from one export. */
export const MAX_RECORDS = 400;

/** Maximum length of a single identity or hash field. */
export const MAX_FIELD_CHARS = 128;

/** Explicit UTC matching window used for weekly and calendar-month fits. */
export const UTC_TOLERANCE_MS = 12 * 60 * 60 * 1000;

export const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

export const ESTIMATE_COUNT = 3;

export const MIN_CONFIRMED_PAYMENTS = 3;
