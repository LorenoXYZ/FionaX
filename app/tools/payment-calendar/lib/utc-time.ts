const ISO_UTC =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,3}))?(Z|[+-]\d{2}:\d{2})$/;

/** Parse an ISO-8601 timestamp and return epoch milliseconds in UTC. */
export function parseUtcMs(value: unknown): number | null {
  if (typeof value !== "string") return null;
  const match = ISO_UTC.exec(value);
  if (!match) return null;
  const ms = Date.parse(value);
  if (!Number.isFinite(ms)) return null;
  return ms;
}

/** Format epoch milliseconds as a canonical UTC ISO-8601 instant. */
export function formatUtc(ms: number): string {
  return new Date(ms).toISOString().replace(/\.000Z$/, "Z");
}

export function utcParts(ms: number): {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  milli: number;
} {
  const date = new Date(ms);
  return {
    year: date.getUTCFullYear(),
    month: date.getUTCMonth(),
    day: date.getUTCDate(),
    hour: date.getUTCHours(),
    minute: date.getUTCMinutes(),
    second: date.getUTCSeconds(),
    milli: date.getUTCMilliseconds()
  };
}

/** Last calendar day of a UTC month. Month is 0-based. */
export function daysInUtcMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
}

export function isUtcMonthEnd(ms: number): boolean {
  const parts = utcParts(ms);
  return parts.day === daysInUtcMonth(parts.year, parts.month);
}

export function utcMonthIndex(ms: number): number {
  const parts = utcParts(ms);
  return parts.year * 12 + parts.month;
}

/**
 * Add calendar months in UTC, clamping the day to the target month length.
 * January 31 plus one month becomes February 28 or 29.
 */
export function addCalendarMonthsUtc(ms: number, months: number): number {
  const parts = utcParts(ms);
  const total = parts.month + months;
  const year = parts.year + Math.floor(total / 12);
  const month = ((total % 12) + 12) % 12;
  const day = Math.min(parts.day, daysInUtcMonth(year, month));
  return Date.UTC(year, month, day, parts.hour, parts.minute, parts.second, parts.milli);
}

/** Instant on the last day of the UTC month that contains `anchorMs`, keeping the clock time of `clockMs`. */
export function monthEndWithClock(anchorMs: number, clockMs: number): number {
  const month = utcParts(anchorMs);
  const clock = utcParts(clockMs);
  const day = daysInUtcMonth(month.year, month.month);
  return Date.UTC(month.year, month.month, day, clock.hour, clock.minute, clock.second, clock.milli);
}

export function absMs(a: number, b: number): number {
  return a >= b ? a - b : b - a;
}
