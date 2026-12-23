import { copy } from "@/app/tools/holder-concentration/copy";
import type { FieldIssue, HolderConcentrationError, HolderConcentrationErrorCode } from "@/app/tools/holder-concentration/types";

export function toolError(code: HolderConcentrationErrorCode, issues: FieldIssue[] = [], message = copy.errors[code]): HolderConcentrationError {
  return { code, message, issues };
}

export function toToolError(error: unknown): HolderConcentrationError {
  if (error && typeof error === "object" && "code" in error && "message" in error) {
    const candidate = error as HolderConcentrationError;
    return {
      code: candidate.code,
      message: candidate.message,
      issues: Array.isArray(candidate.issues) ? candidate.issues : []
    };
  }
  if (error instanceof Error) {
    return toolError("malformed_data", [], "The snapshot could not be processed.");
  }
  return toolError("malformed_data", [], "Unexpected processing error.");
}
