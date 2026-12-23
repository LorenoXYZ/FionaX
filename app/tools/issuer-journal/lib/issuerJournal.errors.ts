import type { FieldError, IssuerJournalError, IssuerJournalErrorCode } from "@/app/tools/issuer-journal/types";
import { copy } from "@/app/tools/issuer-journal/copy";

export class JournalFailure extends Error {
  constructor(
    public readonly code: IssuerJournalErrorCode,
    message: string,
    public readonly fields: FieldError[] = []
  ) {
    super(message);
  }
}

export function toToolError(error: unknown): IssuerJournalError {
  if (error instanceof JournalFailure) {
    return { code: error.code, message: error.message, fields: error.fields };
  }
  return { code: "malformed_data", message: copy.errors.malformed_data, fields: [{ field: "operations", message: copy.errors.malformed_data }] };
}

export function fieldError(code: IssuerJournalErrorCode, field: string, message: string, row?: number): JournalFailure {
  return new JournalFailure(code, message, [{ field, row, message }]);
}
