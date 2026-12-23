import type { SubmissionTimelineInput, SubmissionTimelineResult } from "@/app/tools/submission-timeline/types";
import { indexAttemptGroups } from "@/app/tools/submission-timeline/lib/attempt-groups";
import { buildStatusTimelines } from "@/app/tools/submission-timeline/lib/status-timeline";

export function runSubmissionTimeline(input: SubmissionTimelineInput): SubmissionTimelineResult {
  const indexed = indexAttemptGroups(input.rows, input.network);
  const timelines = buildStatusTimelines(indexed.groups);
  const empty = indexed.groups.length === 0;
  const incomplete = timelines.some((timeline) => timeline.incomplete) || indexed.rowErrors.length > 0;
  const network = input.network ?? indexed.attempts.find((attempt) => attempt.network)?.network;

  return {
    source: input.source,
    network,
    attempts: indexed.attempts,
    groups: indexed.groups,
    timelines,
    exclusions: indexed.exclusions,
    rowErrors: indexed.rowErrors,
    empty,
    incomplete,
    contradictionCount: timelines.reduce((count, timeline) => count + timeline.contradictions.length, 0)
  };
}
