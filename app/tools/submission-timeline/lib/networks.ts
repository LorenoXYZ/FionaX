import { MAX_NETWORK_LENGTH } from "@/app/tools/submission-timeline/lib/limits";
import { SubmissionTimelineFailure } from "@/app/tools/submission-timeline/lib/submissionTimeline.errors";

export function parseNetwork(raw: unknown): string {
  if (typeof raw !== "string") {
    throw new SubmissionTimelineFailure("malformed_data", "network must be a non-empty string.", "network");
  }
  const value = raw.trim();
  if (!value) {
    throw new SubmissionTimelineFailure("malformed_data", "network must be a non-empty string.", "network");
  }
  if (value.length > MAX_NETWORK_LENGTH) {
    throw new SubmissionTimelineFailure(
      "malformed_data",
      `network must be at most ${MAX_NETWORK_LENGTH} characters.`,
      "network"
    );
  }
  return value;
}

export function optionalNetwork(raw: unknown): string | undefined {
  if (raw === undefined || raw === null || raw === "") return undefined;
  return parseNetwork(raw);
}
