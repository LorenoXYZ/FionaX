import type { PaymentCalendarErrorCode, PatternKind, ResultKind } from "./types";

export const copy = {
  title: "Recurring Payment Calendar",
  idle: "Paste a Horizon payment export to group successful outgoing payments and estimate the next expected dates.",
  loading: "Grouping payments and fitting calendar patterns…",
  empty: "Paste a Horizon payments page, a records array, or load the annotated sample. Secret keys are rejected. Nothing is submitted.",
  emptyResult: "The export parsed, but it contains no successful payment rows to place on a calendar.",
  incomplete: "Incomplete evidence",
  invalid: "Invalid input",
  sampleHelp: "Load the annotated sample, replace it with your own export, or reset to clear every previous result.",
  formLabel: "Horizon payment export",
  formHint: "JSON only. Bound is 200,000 characters and 400 records. Amounts stay as exact decimal strings. UTC tolerance is 12 hours.",
  loadSample: "Load sample",
  analyze: "Analyze export",
  analyzing: "Analyzing…",
  reset: "Reset",
  summaryTab: "Summary",
  detailTab: "Detail",
  seriesHeading: "Normalized payments",
  exclusionsHeading: "Exclusions",
  calendarHeading: "Calendar fit",
  estimates: "Estimate",
  skipped: "Skipped period",
  oneOff: "One-off transfer",
  sampleAnnotationTitle: "Annotated sample and expected output",
  sampleExpected:
    "Expected sample output: testnet monthly 100.0000000 XLM on day 15 with a 2024-04-15 estimate; weekly 25.0000000 USDC with a skipped week of 2024-03-25 and a 2024-04-08 estimate; leap-year month-end 50.0000000 XLM through 2024-02-29 with a 2024-04-30 estimate; one muxed series; one duplicate ignored; one 1.0000000 XLM one-off transfer.",
  errors: {
    invalid_input: "The paste is not a supported Horizon payment export.",
    too_large: "The paste exceeds the documented size or record bound.",
    secret_rejected: "Secret keys are not accepted. Remove any seed and paste public payment records only.",
    malformed_json: "The paste is not valid JSON.",
    malformed_record: "One or more payment rows could not be read. Fix the referenced row or field."
  } satisfies Record<PaymentCalendarErrorCode, string>,
  kinds: {
    calendar: "Recurring calendar",
    empty: "Empty result",
    incomplete: "Incomplete evidence"
  } satisfies Record<ResultKind, string>,
  patterns: {
    weekly: "Weekly",
    calendar_month: "Calendar month",
    one_off: "One-off transfer",
    irregular: "Irregular",
    unconfirmed: "Unconfirmed pattern"
  } satisfies Record<PatternKind, string>
};
