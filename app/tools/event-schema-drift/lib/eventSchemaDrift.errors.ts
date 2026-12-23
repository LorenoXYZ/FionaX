import { copy } from "../copy";
import type { DriftError, DriftErrorCode, FieldIssue } from "../types";

export class DriftFailure extends Error {
  constructor(
    public code: DriftErrorCode,
    message: string,
    public issues: FieldIssue[] = []
  ) {
    super(message);
  }
}

export function fail(code: DriftErrorCode, message: string, issues: FieldIssue[] = []): never {
  throw new DriftFailure(code, message, issues.length > 0 ? issues : [{ path: "$", message }]);
}

export function toToolError(error: unknown): DriftError {
  if (error instanceof DriftFailure) {
    return { code: error.code, message: error.message, issues: error.issues };
  }
  return {
    code: "invalid_input",
    message: copy.errors.invalid_input,
    issues: [{ path: "$", message: copy.errors.invalid_input }]
  };
}

export function errorFor(code: DriftErrorCode, issues: FieldIssue[] = []): DriftError {
  return { code, message: copy.errors[code], issues };
}
