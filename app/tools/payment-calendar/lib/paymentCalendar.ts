import { parseExportJson, validatePaymentCalendarInput } from "../schema";
import type {
  Exclusion,
  FieldIssue,
  NormalizedPayment,
  PaymentCalendarInput,
  PaymentCalendarResult,
  ResultKind
} from "../types";
import { parseHorizonExport } from "./export-parse";
import { fitAllSeries } from "./calendar-fit";
import { UTC_TOLERANCE_MS } from "./limits";
import { normalizePaymentRecord } from "./record-normalize";
import { groupPaymentSeries } from "./payment-series";
import { CalendarFailure } from "./paymentCalendar.errors";
import { formatUtc, parseUtcMs } from "./utc-time";
import { copy } from "../copy";

function latestMs(values: number[]): number | undefined {
  if (values.length === 0) return undefined;
  return values.reduce((max, value) => (value > max ? value : max), values[0]);
}

/** Build a recurring-payment calendar from a validated offline export. */
export function runPaymentCalendar(input: PaymentCalendarInput): PaymentCalendarResult {
  const document = parseExportJson(input.raw);
  const parsed = parseHorizonExport(document);
  const issues: FieldIssue[] = [...parsed.issues];
  const exclusions: Exclusion[] = [];
  const payments: NormalizedPayment[] = [];

  parsed.records.forEach((record, index) => {
    const outcome = normalizePaymentRecord(record, index + 1);
    issues.push(...outcome.issues);
    if (outcome.exclusion) exclusions.push(outcome.exclusion);
    if (outcome.payment) payments.push(outcome.payment);
  });

  const blocking = issues.filter((item) => item.code === "malformed_record" || item.code === "malformed_json");
  if (payments.length === 0 && blocking.length > 0) {
    throw new CalendarFailure("malformed_record", copy.errors.malformed_record, issues);
  }

  const grouped = groupPaymentSeries(payments);
  exclusions.push(...grouped.exclusions);

  const asOfMs =
    (parsed.asOf ? parseUtcMs(parsed.asOf) : null) ??
    latestMs(grouped.payments.map((payment) => payment.createdAtMs)) ??
    Date.parse("1970-01-01T00:00:00Z");
  const series = fitAllSeries(grouped.series, asOfMs);

  const notes: string[] = [`UTC tolerance is ${UTC_TOLERANCE_MS / 3_600_000} hours.`];
  if (parsed.truncated) {
    notes.push("The export includes a next-page link, so later payments may be missing.");
  }
  if (parsed.network === "unknown") {
    notes.push("Network identity was not present on the export.");
  }

  const incomplete =
    parsed.truncated ||
    parsed.network === "unknown" ||
    issues.some((item) => item.code === "incomplete_field" || item.code === "malformed_record") ||
    series.some((item) => item.incomplete);

  let kind: ResultKind = "calendar";
  if (grouped.payments.length === 0) kind = "empty";
  else if (incomplete) kind = "incomplete";

  if (kind === "empty") notes.unshift(copy.emptyResult);
  if (kind === "incomplete") notes.unshift("Some rows, pages, or series lack complete evidence.");
  if (series.some((item) => item.nextEstimates.length > 0)) {
    notes.push("Future dates after the last observed payment are estimates.");
  }

  return {
    kind,
    network: parsed.network,
    sourceAccount: parsed.sourceAccount,
    asOf: formatUtc(asOfMs),
    utcToleranceMs: UTC_TOLERANCE_MS,
    payments: grouped.payments,
    exclusions,
    series,
    issues,
    truncated: parsed.truncated,
    notes
  };
}

export function analyzeExport(raw: string): PaymentCalendarResult {
  return runPaymentCalendar(validatePaymentCalendarInput(raw));
}
