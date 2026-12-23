import type {
  FieldError,
  InputSource,
  SubmissionTimelineError,
  SubmissionTimelineInput,
  SubmissionTimelineRow
} from "@/app/tools/submission-timeline/types";
import { MAX_CHARACTERS, MAX_GROUPS, MAX_ROWS } from "@/app/tools/submission-timeline/lib/limits";
import { optionalNetwork } from "@/app/tools/submission-timeline/lib/networks";
import { containsSecretKey, rawTextContainsSecret } from "@/app/tools/submission-timeline/lib/secrets";
import { SubmissionTimelineFailure } from "@/app/tools/submission-timeline/lib/submissionTimeline.errors";

type Validation = { ok: true; input: SubmissionTimelineInput } | { ok: false; error: SubmissionTimelineError };

function fail(code: SubmissionTimelineError["code"], message: string, fieldErrors?: FieldError[]): Validation {
  return { ok: false, error: { code, message, fieldErrors } };
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function looksLikeGroup(value: unknown): boolean {
  const row = asRecord(value);
  return !!row && (Array.isArray(row.attempts) || Array.isArray(row.responses));
}

function flattenGroups(groups: unknown[]): { rows: SubmissionTimelineRow[]; error?: SubmissionTimelineError } {
  if (groups.length > MAX_GROUPS) {
    return { rows: [], error: { code: "too_large", message: `A batch may contain at most ${MAX_GROUPS} attempt groups.` } };
  }
  const rows: SubmissionTimelineRow[] = [];
  for (let groupIndex = 0; groupIndex < groups.length; groupIndex++) {
    const group = asRecord(groups[groupIndex]);
    const nested = group && (Array.isArray(group.attempts) ? group.attempts : Array.isArray(group.responses) ? group.responses : null);
    if (!group || !nested) {
      return {
        rows: [],
        error: {
          code: "malformed_data",
          message: `Group ${groupIndex + 1} must be an object with an attempts or responses array.`,
          fieldErrors: [{ group: groupIndex + 1, field: "attempts", message: "Expected an attempts array." }]
        }
      };
    }
    nested.forEach((attempt) => {
      const merged =
        attempt && typeof attempt === "object" && !Array.isArray(attempt)
          ? {
              ...(attempt as Record<string, unknown>),
              network: (attempt as Record<string, unknown>).network ?? group.network,
              hash:
                (attempt as Record<string, unknown>).hash ??
                (attempt as Record<string, unknown>).txHash ??
                group.hash ??
                group.txHash
            }
          : attempt;
      rows.push({ raw: merged, row: rows.length + 1, group: groupIndex + 1 });
    });
  }
  return { rows };
}

function readEnvelopeNetwork(value: unknown): string | undefined {
  const row = asRecord(value);
  if (!row) return undefined;
  try {
    return optionalNetwork(row.network ?? row.networkPassphrase ?? row.network_passphrase);
  } catch (error) {
    if (error instanceof SubmissionTimelineFailure) throw error;
    return undefined;
  }
}

export function validateSubmissionTimelineInput(raw: string): Validation {
  if (!raw.trim()) return fail("invalid_input", "Paste redacted RPC attempt records first.");
  if (raw.length > MAX_CHARACTERS) {
    return fail("too_large", `Input exceeds ${MAX_CHARACTERS.toLocaleString("en-US")} characters.`);
  }
  if (rawTextContainsSecret(raw)) {
    return fail("invalid_input", "Secret keys are not accepted. Paste public, redacted RPC attempts only.");
  }

  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return fail("malformed_data", "Paste valid JSON. Row references appear after the envelope parses.");
  }
  if (containsSecretKey(value)) {
    return fail("invalid_input", "Secret keys are not accepted. Paste public, redacted RPC attempts only.");
  }

  let source: InputSource = "array";
  let records: unknown;
  let network: string | undefined;
  try {
    network = readEnvelopeNetwork(value);
  } catch (error) {
    if (error instanceof SubmissionTimelineFailure) {
      return fail(error.code, error.message, [{ field: error.field, message: error.message }]);
    }
    throw error;
  }

  if (Array.isArray(value)) {
    if (value.length > 0 && value.every(looksLikeGroup)) {
      source = "attempt_groups";
      const flattened = flattenGroups(value);
      if (flattened.error) return { ok: false, error: flattened.error };
      records = flattened.rows;
    } else if (value.some(looksLikeGroup)) {
      return fail("unsupported_variant", "Do not mix attempt groups and bare attempt records in one array.");
    } else {
      records = value.map((rawRow, index) => ({ raw: rawRow, row: index + 1 }));
    }
  } else {
    const object = asRecord(value);
    if (object && Array.isArray(object.groups)) {
      source = "attempt_groups";
      const flattened = flattenGroups(object.groups);
      if (flattened.error) return { ok: false, error: flattened.error };
      records = flattened.rows;
    } else if (object && Array.isArray(object.attempts)) {
      source = "attempts_object";
      records = object.attempts.map((rawRow, index) => ({ raw: rawRow, row: index + 1 }));
    } else if (object && Array.isArray(object.responses)) {
      source = "attempts_object";
      records = object.responses.map((rawRow, index) => ({ raw: rawRow, row: index + 1 }));
    } else {
      return fail(
        "unsupported_variant",
        "Expected an attempt array, an { attempts } object, or attempt groups with network and hash."
      );
    }
  }

  const rows = records as SubmissionTimelineRow[];
  if (rows.length === 0) return fail("invalid_input", "No RPC attempt records were supplied.");
  if (rows.length > MAX_ROWS) return fail("too_large", `A batch may contain at most ${MAX_ROWS} attempt records.`);
  return { ok: true, input: { source, rows, network } };
}
