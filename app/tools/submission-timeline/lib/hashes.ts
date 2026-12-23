import { HASH_LENGTH } from "@/app/tools/submission-timeline/lib/limits";
import { SubmissionTimelineFailure } from "@/app/tools/submission-timeline/lib/submissionTimeline.errors";

const HASH_PATTERN = /^[0-9a-fA-F]{64}$/;

export function parseHash(raw: unknown): string {
  if (typeof raw !== "string") {
    throw new SubmissionTimelineFailure("malformed_data", "hash must be a 64-character hexadecimal transaction hash.", "hash");
  }
  const value = raw.trim();
  if (value.length !== HASH_LENGTH || !HASH_PATTERN.test(value)) {
    throw new SubmissionTimelineFailure("malformed_data", "hash must be a 64-character hexadecimal transaction hash.", "hash");
  }
  return value.toLowerCase();
}
