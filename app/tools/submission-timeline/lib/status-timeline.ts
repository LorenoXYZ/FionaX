import type {
  AttemptGroup,
  Contradiction,
  NormalizedAttempt,
  StatusTimeline,
  TerminalStatus
} from "@/app/tools/submission-timeline/types";
import { isTerminalStatus } from "@/app/tools/submission-timeline/lib/statuses";
import { elapsedMilliseconds } from "@/app/tools/submission-timeline/lib/timestamps";

function terminalAttempts(attempts: NormalizedAttempt[]): NormalizedAttempt[] {
  return attempts.filter((attempt) => isTerminalStatus(attempt.status));
}

function collectContradictions(attempts: NormalizedAttempt[]): Contradiction[] {
  const contradictions: Contradiction[] = [];
  const terminals = terminalAttempts(attempts);
  const statuses = new Set(terminals.map((attempt) => attempt.status));

  if (statuses.size > 1) {
    contradictions.push({
      kind: "terminal_conflict",
      message: "This hash observed both SUCCESS and FAILED. Treat the ledger outcome as contradictory.",
      rows: terminals.map((attempt) => attempt.row)
    });
  }

  for (let index = 1; index < terminals.length; index++) {
    const previous = terminals[index - 1];
    const current = terminals[index];
    if (previous.status !== current.status) {
      contradictions.push({
        kind: "status_reversal",
        message: `Terminal status changed from ${previous.status} on row ${previous.row} to ${current.status} on row ${current.row}.`,
        rows: [previous.row, current.row]
      });
    }
  }

  const firstTerminal = terminals[0];
  if (firstTerminal?.status === "SUCCESS") {
    const laterErrors = attempts.filter(
      (attempt) => attempt.method === "sendTransaction" && attempt.status === "ERROR" && attempt.timestampMs >= firstTerminal.timestampMs
    );
    if (laterErrors.length > 0) {
      contradictions.push({
        kind: "success_after_error",
        message: "A sendTransaction ERROR was observed at or after the first SUCCESS.",
        rows: [firstTerminal.row, ...laterErrors.map((attempt) => attempt.row)]
      });
    }
  }

  const firstSuccess = terminals.find((attempt) => attempt.status === "SUCCESS");
  if (firstSuccess) {
    const priorErrors = attempts.filter(
      (attempt) => attempt.status === "ERROR" && compareBeforeOrEqual(attempt, firstSuccess) && attempt.row !== firstSuccess.row
    );
    const successAfterError = priorErrors.length > 0 && firstTerminal?.status === "SUCCESS";
    if (successAfterError && !contradictions.some((item) => item.kind === "success_after_error")) {
      contradictions.push({
        kind: "success_after_error",
        message: "A send ERROR was observed before a later SUCCESS. Keep both rows as conflicting evidence.",
        rows: [...priorErrors.map((attempt) => attempt.row), firstSuccess.row]
      });
    }
  }

  return contradictions;
}

function compareBeforeOrEqual(left: NormalizedAttempt, right: NormalizedAttempt): boolean {
  if (left.timestampMs !== right.timestampMs) return left.timestampMs < right.timestampMs;
  return left.row <= right.row;
}

export function buildStatusTimeline(group: AttemptGroup): StatusTimeline {
  const attempts = group.attempts;
  const first = attempts[0];
  const terminals = terminalAttempts(attempts);
  const firstTerminal = terminals[0];
  const elapsedMs =
    first && firstTerminal ? elapsedMilliseconds(first.timestampMs, firstTerminal.timestampMs) : undefined;
  const contradictions = collectContradictions(attempts);
  const incomplete = !firstTerminal;

  return {
    key: group.key,
    network: group.network,
    hash: group.hash,
    attempts,
    firstTimestamp: first.timestamp,
    firstTimestampMs: first.timestampMs,
    firstTerminal,
    elapsedMs,
    terminalStatus: firstTerminal ? (firstTerminal.status as TerminalStatus) : undefined,
    duplicateCount: attempts.filter((attempt) => attempt.status === "DUPLICATE").length,
    notFoundCount: attempts.filter((attempt) => attempt.status === "NOT_FOUND").length,
    tryAgainCount: attempts.filter((attempt) => attempt.status === "TRY_AGAIN_LATER").length,
    incomplete,
    contradictions
  };
}

export function buildStatusTimelines(groups: AttemptGroup[]): StatusTimeline[] {
  return groups.map(buildStatusTimeline);
}
