import { FrequencyFailure, type FrequencyError } from "../types";

export function toToolError(error: unknown): FrequencyError {
  if (error instanceof FrequencyFailure) {
    return { code: error.code, issues: error.issues };
  }
  return {
    code: "malformed_data",
    issues: [{ field: "$", message: "The export could not be read as decoded invocation JSON." }]
  };
}
