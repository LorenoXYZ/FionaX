import type { FieldError, SubmissionTimelineError, SubmissionTimelineErrorCode } from "@/app/tools/submission-timeline/types";

export class SubmissionTimelineFailure extends Error {
  constructor(
    public readonly code: SubmissionTimelineErrorCode,
    message: string,
    public readonly field?: string
  ) {
    super(message);
  }
}

export function toToolError(error: unknown): SubmissionTimelineError {
  if (error instanceof SubmissionTimelineFailure) {
    return { code: error.code, message: error.message };
  }
  return { code: "malformed_data", message: "Unable to inspect these RPC attempts. Check the pasted JSON." };
}

export function fieldError(row: number | undefined, field: string | undefined, message: string, group?: number): FieldError {
  return { row, group, field, message };
}
