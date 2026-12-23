import type {
  AttemptGroup,
  ExcludedAttempt,
  FieldError,
  NormalizedAttempt,
  SubmissionTimelineRow
} from "@/app/tools/submission-timeline/types";
import { mergeAttemptFields, parseAttempt, readMethodLabel } from "@/app/tools/submission-timeline/lib/attempts";
import { parseMethod } from "@/app/tools/submission-timeline/lib/statuses";
import { SubmissionTimelineFailure, fieldError } from "@/app/tools/submission-timeline/lib/submissionTimeline.errors";

export function groupKey(network: string, hash: string): string {
  return `${network}\u0000${hash}`;
}

export function compareAttempts(left: NormalizedAttempt, right: NormalizedAttempt): number {
  if (left.timestampMs !== right.timestampMs) return left.timestampMs < right.timestampMs ? -1 : 1;
  return left.row - right.row;
}

export function orderAttempts(attempts: NormalizedAttempt[]): NormalizedAttempt[] {
  return [...attempts].sort(compareAttempts);
}

function compareGroups(left: AttemptGroup, right: AttemptGroup): number {
  const leftFirst = left.attempts[0];
  const rightFirst = right.attempts[0];
  if (leftFirst && rightFirst && leftFirst.timestampMs !== rightFirst.timestampMs) {
    return leftFirst.timestampMs < rightFirst.timestampMs ? -1 : 1;
  }
  const network = left.network.localeCompare(right.network);
  if (network !== 0) return network;
  return left.hash.localeCompare(right.hash);
}

export function indexAttemptGroups(
  rows: SubmissionTimelineRow[],
  fallbackNetwork?: string
): {
  attempts: NormalizedAttempt[];
  groups: AttemptGroup[];
  exclusions: ExcludedAttempt[];
  rowErrors: FieldError[];
} {
  const parsed: NormalizedAttempt[] = [];
  const exclusions: ExcludedAttempt[] = [];
  const rowErrors: FieldError[] = [];

  rows.forEach((source, index) => {
    try {
      const merged = mergeAttemptFields(source.raw);
      const method = parseMethod(merged.method);
      if (!method) {
        exclusions.push({
          row: source.row,
          group: source.group,
          type: readMethodLabel(merged),
          reason:
            readMethodLabel(merged) === "unknown"
              ? "Row has no sendTransaction or getTransaction method."
              : `Method ${readMethodLabel(merged)} is not a submission or poll attempt.`
        });
        return;
      }
      parsed.push(parseAttempt(merged, source, index, fallbackNetwork));
    } catch (error) {
      if (error instanceof SubmissionTimelineFailure) {
        rowErrors.push(fieldError(source.row, error.field, error.message, source.group));
        return;
      }
      rowErrors.push(fieldError(source.row, undefined, "Unable to parse this attempt row.", source.group));
    }
  });

  const grouped = new Map<string, NormalizedAttempt[]>();
  for (const attempt of parsed) {
    const key = groupKey(attempt.network, attempt.hash);
    const list = grouped.get(key) ?? [];
    list.push(attempt);
    grouped.set(key, list);
  }

  const groups: AttemptGroup[] = [];
  for (const [key, groupAttempts] of grouped) {
    const ordered = orderAttempts(groupAttempts);
    groups.push({
      key,
      network: ordered[0].network,
      hash: ordered[0].hash,
      attempts: ordered
    });
  }
  groups.sort(compareGroups);

  return {
    attempts: orderAttempts(parsed),
    groups,
    exclusions,
    rowErrors
  };
}
