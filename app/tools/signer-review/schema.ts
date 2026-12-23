import { MAX_CHARACTERS, MAX_OBSERVATIONS, MAX_SIGNERS } from "@/app/tools/signer-review/lib/limits";
import { containsSecretSeed } from "@/app/tools/signer-review/lib/secret-scan";
import { parseObservationRecord } from "@/app/tools/signer-review/lib/observation-records";
import { parseSignerRecord } from "@/app/tools/signer-review/lib/signer-records";
import { parseInstant } from "@/app/tools/signer-review/lib/time";
import { windowFromFields } from "@/app/tools/signer-review/lib/usage-index";
import { fail } from "@/app/tools/signer-review/lib/signerReview.errors";
import type {
  CoverageDates,
  FieldIssue,
  NormalizedInput,
  ObservationRecord,
  SignerRecord,
  SignerReviewError
} from "@/app/tools/signer-review/types";

type Validation = { ok: true; input: NormalizedInput } | { ok: false; error: SignerReviewError };

function readCoverage(raw: unknown, issues: FieldIssue[], incompleteReasons: string[]): CoverageDates {
  if (raw === undefined || raw === null) {
    incompleteReasons.push("coverage.start and coverage.end are missing.");
    return { start: null, end: null };
  }
  if (typeof raw !== "object" || Array.isArray(raw)) {
    issues.push({ path: "coverage", message: "coverage must be an object with start and end timestamps." });
    return { start: null, end: null };
  }
  const coverage = raw as Record<string, unknown>;
  let start: string | null = null;
  let end: string | null = null;
  if (coverage.start === undefined || coverage.start === null || coverage.start === "") {
    incompleteReasons.push("coverage.start is missing.");
  } else {
    const parsed = parseInstant(coverage.start, "coverage.start");
    if (!parsed.ok) issues.push(parsed.issue);
    else start = parsed.value.iso;
  }
  if (coverage.end === undefined || coverage.end === null || coverage.end === "") {
    incompleteReasons.push("coverage.end is missing.");
  } else {
    const parsed = parseInstant(coverage.end, "coverage.end");
    if (!parsed.ok) issues.push(parsed.issue);
    else end = parsed.value.iso;
  }
  if (start && end && Date.parse(start) > Date.parse(end)) {
    issues.push({ path: "coverage.end", message: "Coverage end must be on or after coverage start." });
  }
  return { start, end };
}

/** Bound size and secrets before parsing, then validate rows with path references. */
export function validateSignerReviewInput(raw: string, windowStart: string, windowEnd: string): Validation {
  if (raw.length > MAX_CHARACTERS) {
    return { ok: false, error: fail("too_large", "Input exceeds 256,000 characters.", [{ path: "$", message: "Paste a smaller document." }]) };
  }
  if (containsSecretSeed(raw)) {
    return {
      ok: false,
      error: fail("invalid_input", "Secret seeds are rejected and were not stored.", [
        { path: "$", message: "Remove any S… secret seed and paste public keys only." }
      ])
    };
  }
  if (!raw.trim()) {
    return { ok: false, error: fail("invalid_input", "Paste a signer list and usage export.", [{ path: "$", message: "The document is empty." }]) };
  }

  const window = windowFromFields(windowStart, windowEnd);
  if (!window.ok) {
    return { ok: false, error: fail("invalid_input", "Choose a valid time window.", window.issues) };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, error: fail("malformed_data", "Paste valid JSON.", [{ path: "$", message: "The document is not valid JSON." }]) };
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return {
      ok: false,
      error: fail("unsupported_variant", "Expected a JSON object with signers and observations.", [{ path: "$", message: "Root value must be an object." }])
    };
  }

  const document = parsed as Record<string, unknown>;
  const issues: FieldIssue[] = [];
  const incompleteReasons: string[] = [];

  if (!Array.isArray(document.signers)) {
    issues.push({ path: "signers", message: "signers must be an array." });
  }
  if (!Array.isArray(document.observations)) {
    issues.push({ path: "observations", message: "observations must be an array." });
  }
  if (issues.length > 0) {
    return { ok: false, error: fail("unsupported_variant", "Use the documented object shape.", issues) };
  }

  const signerRows = document.signers as unknown[];
  const observationRows = document.observations as unknown[];
  if (signerRows.length > MAX_SIGNERS) {
    return {
      ok: false,
      error: fail("too_large", "A review may contain at most 200 signers.", [{ path: "signers", message: "Reduce the signer list to 200 rows." }])
    };
  }
  if (observationRows.length > MAX_OBSERVATIONS) {
    return {
      ok: false,
      error: fail("too_large", "A review may contain at most 500 observations.", [
        { path: "observations", message: "Reduce the usage export to 500 rows." }
      ])
    };
  }

  let network: string | null = null;
  if (document.network !== undefined && document.network !== null) {
    if (typeof document.network !== "string" || !document.network.trim()) {
      issues.push({ path: "network", message: "network must be a non-empty string when present." });
    } else {
      network = document.network.trim();
    }
  }

  const coverage = readCoverage(document.coverage, issues, incompleteReasons);
  const signers: SignerRecord[] = [];
  signerRows.forEach((row, index) => {
    const parsedRow = parseSignerRecord(row, index);
    if (!parsedRow.ok) issues.push(...parsedRow.issues);
    else {
      signers.push(parsedRow.record);
      if (parsedRow.incomplete) incompleteReasons.push(`signers[${index}].weight is missing.`);
    }
  });

  const observations: ObservationRecord[] = [];
  observationRows.forEach((row, index) => {
    const parsedRow = parseObservationRecord(row, index);
    if (!parsedRow.ok) issues.push(...parsedRow.issues);
    else if (!parsedRow.record) {
      if (parsedRow.incomplete) incompleteReasons.push(`${parsedRow.incomplete.path}: ${parsedRow.incomplete.message}`);
    } else {
      observations.push(parsedRow.record);
    }
  });

  if (issues.length > 0) {
    const unsupportedType = issues.some((issue) => issue.path.endsWith(".type"));
    return {
      ok: false,
      error: fail(unsupportedType ? "unsupported_variant" : "malformed_data", "Fix the referenced rows or fields.", issues)
    };
  }

  if (
    coverage.start &&
    coverage.end &&
    (Date.parse(coverage.start) > Date.parse(window.window.start) || Date.parse(coverage.end) < Date.parse(window.window.end))
  ) {
    incompleteReasons.push("The selected window extends beyond the declared coverage dates.");
  }

  return {
    ok: true,
    input: {
      network,
      window: window.window,
      coverage,
      signers,
      observations,
      incompleteReasons: [...new Set(incompleteReasons)]
    }
  };
}
