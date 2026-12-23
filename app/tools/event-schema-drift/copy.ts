import type { DriftErrorCode, DriftOutcome } from "./types";

export const copy = {
  title: "Contract Event Schema Drift",
  eyebrow: "Soroban",
  idle: "Compare decoded contract-event shapes across two ledger windows. Nothing is fetched, signed, or stored.",
  loading: "Deriving bounded type signatures from the pasted events…",
  empty: "Paste decoded events for a baseline window and a comparison window, or load the annotated sample.",
  inputLabel: "Decoded event windows",
  inputHelp: "JSON only. Ledger numbers are decimal strings. Scalar payload values are ignored when shapes are derived.",
  submit: "Compare shapes",
  loadSample: "Load sample",
  reset: "Reset",
  sampleTitle: "Annotated sample",
  sampleBody: "Two windows of transfer events on one contract. Reordered map entries stay one shape. A later vector whose element type changes from u32 to i128 is drift.",
  sampleExpected: "Expected output: outcome drift; the map shape is unchanged; the comparison window adds vec<i128> and drops vec<u32>.",
  summaryTitle: "Shape summary",
  detailTitle: "Normalized events",
  diffTitle: "Variant comparison",
  shapesHelp: "Each row is a derived signature. Scalar values are omitted. Exclusions list events that were skipped.",
  diffHelp: "Each finding names the contract, event family, and a representative ledger and event id from the source paste.",
  keyboardHint: "Use Tab to move through the summary and detail regions. Press Enter or Space on a source reference to focus that row.",
  outcome: {
    stable: "Both windows show the same shapes for every observed contract and event family.",
    drift: "At least one contract and event family changed shape between the two windows.",
    empty: "The paste is valid, but neither window contains a contract event to compare.",
    incomplete: "The comparison cannot prove a stable schema because evidence is missing."
  } satisfies Record<DriftOutcome, string>,
  emptyTitle: "No events to compare",
  incompleteTitle: "Incomplete evidence",
  invalidTitle: "The paste could not be used",
  exclusionsTitle: "Excluded rows",
  noExclusions: "No rows were excluded.",
  sourceRef: "Source",
  errors: {
    invalid_input: "Fix the named field or row. Ledger numbers are inclusive decimal strings, and each event must sit inside its window.",
    malformed_data: "Paste one JSON object with baseline and comparison windows. Broken JSON and missing arrays are rejected.",
    unsupported_variant: "Use a supported decoded value type. Unknown ScVal kinds are not treated as wildcards.",
    too_large: "The paste, event count, nesting, or derived signature exceeded a documented bound.",
    secret_rejected: "A secret key was rejected and was not stored or repeated."
  } satisfies Record<DriftErrorCode, string>
};
