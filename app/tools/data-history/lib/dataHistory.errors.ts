import type { DataHistoryErrorCode, FieldError } from "../types";

export class DataHistoryFailure extends Error {
  constructor(public readonly errors: FieldError[]) {
    super(errors[0]?.message ?? "invalid_input");
  }
}

export function toFieldErrors(error: unknown): FieldError[] {
  if (error instanceof DataHistoryFailure) return error.errors;
  if (error instanceof SyntaxError) {
    return [{ code: "malformed_data", field: "input", message: "Paste valid JSON." }];
  }
  return [{ code: "invalid_input", field: "input", message: "The pasted document could not be replayed." }];
}

export function primaryErrorCode(errors: FieldError[]): DataHistoryErrorCode {
  return errors[0]?.code ?? "invalid_input";
}
