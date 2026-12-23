import { copy } from "../copy";
import { FundingLineageFailure, type FundingLineageError } from "../types";

/** Map thrown failures to tool errors without echoing pasted secrets. */
export function toToolError(error: unknown): FundingLineageError {
  if (error instanceof FundingLineageFailure) {
    return {
      code: error.code,
      message: error.message || copy.errors[error.code],
      issues: error.issues
    };
  }
  return {
    code: "malformed_data",
    message: copy.errors.malformed_data,
    issues: [{ field: "json", message: "The paste could not be processed." }]
  };
}
