import { copy } from "../copy";
import type { FieldIssue, PaymentCalendarError, PaymentCalendarErrorCode } from "../types";

export class CalendarFailure extends Error {
  constructor(
    public code: PaymentCalendarErrorCode,
    message: string,
    public issues: FieldIssue[] = []
  ) {
    super(message);
  }
}

export function toToolError(error: unknown): PaymentCalendarError {
  if (error instanceof CalendarFailure) {
    return { code: error.code, message: error.message, issues: error.issues };
  }
  if (error instanceof Error) {
    return { code: "invalid_input", message: error.message, issues: [] };
  }
  return { code: "invalid_input", message: copy.errors.invalid_input, issues: [] };
}

export function issue(
  code: FieldIssue["code"],
  message: string,
  row?: number,
  field?: string
): FieldIssue {
  return { code, message, row, field };
}
