import type { AttemptStatus, PollStatus, RpcMethod, SendStatus, TerminalStatus } from "@/app/tools/submission-timeline/types";
import { SubmissionTimelineFailure } from "@/app/tools/submission-timeline/lib/submissionTimeline.errors";

const SEND_STATUSES = new Set<SendStatus>(["PENDING", "DUPLICATE", "TRY_AGAIN_LATER", "ERROR"]);
const POLL_STATUSES = new Set<PollStatus>(["SUCCESS", "FAILED", "NOT_FOUND"]);
const TERMINAL_STATUSES = new Set<TerminalStatus>(["SUCCESS", "FAILED"]);

const METHOD_ALIASES: Record<string, RpcMethod> = {
  sendTransaction: "sendTransaction",
  send_transaction: "sendTransaction",
  getTransaction: "getTransaction",
  get_transaction: "getTransaction"
};

export function parseMethod(raw: unknown): RpcMethod | null {
  if (typeof raw !== "string" || !raw.trim()) return null;
  return METHOD_ALIASES[raw.trim()] ?? null;
}

export function parseStatus(method: RpcMethod, raw: unknown): AttemptStatus {
  if (typeof raw !== "string" || !raw.trim()) {
    throw new SubmissionTimelineFailure("malformed_data", "status must be a non-empty RPC status string.", "status");
  }
  const status = raw.trim().toUpperCase().replaceAll("-", "_").replaceAll(" ", "_");
  if (method === "sendTransaction") {
    if (!SEND_STATUSES.has(status as SendStatus)) {
      throw new SubmissionTimelineFailure(
        "unsupported_variant",
        "sendTransaction status must be PENDING, DUPLICATE, TRY_AGAIN_LATER or ERROR.",
        "status"
      );
    }
    return status as SendStatus;
  }
  if (!POLL_STATUSES.has(status as PollStatus)) {
    throw new SubmissionTimelineFailure(
      "unsupported_variant",
      "getTransaction status must be SUCCESS, FAILED or NOT_FOUND.",
      "status"
    );
  }
  return status as PollStatus;
}

export function isTerminalStatus(status: AttemptStatus): status is TerminalStatus {
  return TERMINAL_STATUSES.has(status as TerminalStatus);
}
