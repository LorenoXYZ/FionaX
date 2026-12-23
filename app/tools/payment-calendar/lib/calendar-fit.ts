import {
  ESTIMATE_COUNT,
  MIN_CONFIRMED_PAYMENTS,
  UTC_TOLERANCE_MS,
  WEEK_MS
} from "./limits";
import {
  absMs,
  addCalendarMonthsUtc,
  formatUtc,
  isUtcMonthEnd,
  monthEndWithClock,
  utcMonthIndex
} from "./utc-time";
import type {
  CalendarOccurrence,
  NormalizedPayment,
  PatternKind,
  PaymentSeries,
  SkippedPeriod
} from "../types";

interface StepMatch {
  ok: boolean;
  skipped: number;
  skippedAt: number[];
}

function matchWeekly(fromMs: number, toMs: number): StepMatch {
  const delta = toMs - fromMs;
  if (delta <= 0) return { ok: false, skipped: 0, skippedAt: [] };
  const steps = Math.round(delta / WEEK_MS);
  if (steps < 1) return { ok: false, skipped: 0, skippedAt: [] };
  const expected = fromMs + steps * WEEK_MS;
  if (absMs(toMs, expected) > UTC_TOLERANCE_MS) return { ok: false, skipped: 0, skippedAt: [] };
  const skippedAt = [];
  for (let step = 1; step < steps; step += 1) skippedAt.push(fromMs + step * WEEK_MS);
  return { ok: true, skipped: steps - 1, skippedAt };
}

function matchMonthly(fromMs: number, toMs: number): StepMatch {
  const months = utcMonthIndex(toMs) - utcMonthIndex(fromMs);
  if (months < 1) return { ok: false, skipped: 0, skippedAt: [] };

  const clamped = addCalendarMonthsUtc(fromMs, months);
  const monthEnd =
    isUtcMonthEnd(fromMs) && isUtcMonthEnd(toMs) && absMs(toMs, monthEndWithClock(toMs, fromMs)) <= UTC_TOLERANCE_MS;
  const clampedMatch = absMs(toMs, clamped) <= UTC_TOLERANCE_MS;
  if (!monthEnd && !clampedMatch) return { ok: false, skipped: 0, skippedAt: [] };

  const skippedAt = [];
  for (let step = 1; step < months; step += 1) {
    skippedAt.push(monthEnd ? monthEndWithClock(addCalendarMonthsUtc(fromMs, step), fromMs) : addCalendarMonthsUtc(fromMs, step));
  }
  return { ok: true, skipped: months - 1, skippedAt };
}

function score(payments: NormalizedPayment[], matcher: (from: number, to: number) => StepMatch): {
  hits: number;
  skipped: SkippedPeriod[];
  kind: "week" | "month";
} {
  let hits = 0;
  const skipped: SkippedPeriod[] = [];
  const kind = matcher === matchWeekly ? "week" : "month";
  for (let index = 1; index < payments.length; index += 1) {
    const match = matcher(payments[index - 1].createdAtMs, payments[index].createdAtMs);
    if (match.ok) {
      hits += 1;
      for (const at of match.skippedAt) skipped.push({ expectedAt: formatUtc(at), kind });
    }
  }
  return { hits, skipped, kind };
}

function observed(payments: NormalizedPayment[]): CalendarOccurrence[] {
  return payments.map((payment) => ({
    at: payment.createdAt,
    estimate: false,
    sourceRow: payment.row,
    sourceId: payment.id
  }));
}

function project(pattern: PatternKind, lastMs: number, monthEnd: boolean): CalendarOccurrence[] {
  if (pattern !== "weekly" && pattern !== "calendar_month") return [];
  const estimates: CalendarOccurrence[] = [];
  for (let step = 1; step <= ESTIMATE_COUNT; step += 1) {
    const at =
      pattern === "weekly"
        ? lastMs + step * WEEK_MS
        : monthEnd
          ? monthEndWithClock(addCalendarMonthsUtc(lastMs, step), lastMs)
          : addCalendarMonthsUtc(lastMs, step);
    estimates.push({ at: formatUtc(at), estimate: true });
  }
  return estimates;
}

/**
 * Compare weekly and calendar-month patterns with the explicit UTC tolerance
 * and record skipped periods. Future dates are labeled as estimates.
 */
export function fitCalendarSeries(
  grouped: Omit<PaymentSeries, "pattern" | "utcToleranceMs" | "skipped" | "occurrences" | "nextEstimates" | "incomplete" | "notes">,
  asOfMs: number
): PaymentSeries {
  const payments = grouped.payments;
  const notes: string[] = [];
  let pattern: PatternKind = "irregular";
  let skipped: SkippedPeriod[] = [];
  let incomplete = payments.length < MIN_CONFIRMED_PAYMENTS;

  if (payments.length === 1) {
    pattern = "one_off";
    incomplete = false;
    notes.push("A single successful payment is a one-off transfer, not a recurring series.");
  } else if (payments.length === 2) {
    const weekly = matchWeekly(payments[0].createdAtMs, payments[1].createdAtMs);
    const monthly = matchMonthly(payments[0].createdAtMs, payments[1].createdAtMs);
    pattern = "unconfirmed";
    if (weekly.ok) notes.push("One interval matches a weekly step, but two payments are incomplete evidence.");
    else if (monthly.ok) notes.push("One interval matches a calendar-month step, but two payments are incomplete evidence.");
    else notes.push("Two payments do not confirm a weekly or calendar-month pattern.");
  } else {
    const weekly = score(payments, matchWeekly);
    const monthly = score(payments, matchMonthly);
    const pairs = payments.length - 1;
    const weeklyOk = weekly.hits / pairs >= 0.75;
    const monthlyOk = monthly.hits / pairs >= 0.75;
    const monthEndSeries = payments.every((payment) => isUtcMonthEnd(payment.createdAtMs));

    if (weeklyOk && monthlyOk) {
      pattern = monthEndSeries || monthly.hits > weekly.hits ? "calendar_month" : "weekly";
    } else if (monthlyOk && monthly.hits >= weekly.hits) {
      pattern = "calendar_month";
    } else if (weeklyOk) {
      pattern = "weekly";
    } else {
      pattern = "irregular";
      notes.push("Observed dates do not fit a weekly or calendar-month pattern within the UTC tolerance.");
    }

    skipped = pattern === "weekly" ? weekly.skipped : pattern === "calendar_month" ? monthly.skipped : [];
    if (skipped.length > 0) {
      notes.push(`${skipped.length} skipped ${pattern === "weekly" ? "week" : "month"} period(s) were inferred.`);
    }
    incomplete = false;
  }

  const last = payments[payments.length - 1];
  const monthEnd = payments.every((payment) => isUtcMonthEnd(payment.createdAtMs));
  const nextEstimates = project(pattern, last.createdAtMs, monthEnd).filter((item) => Date.parse(item.at) > asOfMs || true);
  if (nextEstimates.length > 0) {
    notes.push("Dates after the last observed payment are estimates.");
  }

  return {
    ...grouped,
    pattern,
    utcToleranceMs: UTC_TOLERANCE_MS,
    skipped,
    occurrences: observed(payments),
    nextEstimates,
    incomplete,
    notes
  };
}

export function fitAllSeries(
  grouped: Array<Omit<PaymentSeries, "pattern" | "utcToleranceMs" | "skipped" | "occurrences" | "nextEstimates" | "incomplete" | "notes">>,
  asOfMs: number
): PaymentSeries[] {
  return grouped.map((series) => fitCalendarSeries(series, asOfMs));
}
