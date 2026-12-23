import type { FieldIssue } from "@/app/tools/signer-review/types";

const ISO_UTC =
  /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2}))?$/;

export interface ParsedInstant {
  iso: string;
  ms: number;
}

/** Parse an ISO-8601 instant. Date-only values are treated as UTC midnight. */
export function parseInstant(raw: unknown, path: string): { ok: true; value: ParsedInstant } | { ok: false; issue: FieldIssue } {
  if (typeof raw !== "string" || !raw.trim()) {
    return { ok: false, issue: { path, message: "Enter an ISO-8601 timestamp." } };
  }
  const text = raw.trim();
  if (!ISO_UTC.test(text)) {
    return { ok: false, issue: { path, message: "Use an ISO-8601 date or UTC timestamp." } };
  }
  const iso = text.length === 10 ? `${text}T00:00:00.000Z` : text;
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) {
    return { ok: false, issue: { path, message: "The timestamp is not a real calendar instant." } };
  }
  return { ok: true, value: { iso: new Date(ms).toISOString(), ms } };
}

/** Inclusive window membership using parsed milliseconds. */
export function instantInRange(ms: number, startMs: number, endMs: number): boolean {
  return ms >= startMs && ms <= endMs;
}

/** UTC calendar date used to group last observed use. */
export function utcDate(iso: string): string {
  return iso.slice(0, 10);
}
