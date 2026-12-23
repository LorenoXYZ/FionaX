import { SubmissionTimelineFailure } from "@/app/tools/submission-timeline/lib/submissionTimeline.errors";

const ISO_PATTERN =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,9})?(?:Z|[+-]\d{2}:\d{2})$/;
const EPOCH_MS_PATTERN = /^\d{13}$/;
const EPOCH_SEC_PATTERN = /^\d{10}$/;

export interface ParsedTimestamp {
  display: string;
  epochMs: bigint;
}

function fromEpochMs(epochMs: bigint, display: string): ParsedTimestamp {
  if (epochMs < 0n) {
    throw new SubmissionTimelineFailure("malformed_data", "timestamp must not be negative.", "timestamp");
  }
  return { display, epochMs };
}

export function parseTimestamp(raw: unknown): ParsedTimestamp {
  if (typeof raw === "number") {
    if (!Number.isSafeInteger(raw)) {
      throw new SubmissionTimelineFailure(
        "malformed_data",
        "timestamp numbers must be safe integers. Prefer an ISO-8601 string or a millisecond string.",
        "timestamp"
      );
    }
    raw = String(raw);
  }
  if (typeof raw !== "string" || !raw.trim()) {
    throw new SubmissionTimelineFailure("malformed_data", "timestamp must be an ISO-8601 instant or an epoch integer.", "timestamp");
  }
  const value = raw.trim();
  if (EPOCH_MS_PATTERN.test(value)) {
    return fromEpochMs(BigInt(value), value);
  }
  if (EPOCH_SEC_PATTERN.test(value)) {
    return fromEpochMs(BigInt(value) * 1000n, value);
  }
  if (!ISO_PATTERN.test(value)) {
    throw new SubmissionTimelineFailure(
      "malformed_data",
      "timestamp must be ISO-8601 with a timezone, 10-digit epoch seconds, or 13-digit epoch milliseconds.",
      "timestamp"
    );
  }
  const parsed = Date.parse(value);
  if (!Number.isFinite(parsed)) {
    throw new SubmissionTimelineFailure("malformed_data", "timestamp is not a real calendar instant.", "timestamp");
  }
  return fromEpochMs(BigInt(parsed), value);
}

export function elapsedMilliseconds(startMs: bigint, endMs: bigint): bigint {
  return endMs - startMs;
}
