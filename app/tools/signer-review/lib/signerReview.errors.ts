import type { FieldIssue, SignerReviewError, SignerReviewErrorCode } from "@/app/tools/signer-review/types";

export class SignerReviewFailure extends Error {
  constructor(
    public readonly code: SignerReviewErrorCode,
    message: string,
    public readonly issues: FieldIssue[] = []
  ) {
    super(message);
  }
}

export function fail(code: SignerReviewErrorCode, message: string, issues: FieldIssue[] = []): SignerReviewError {
  return { code, message, issues: issues.length > 0 ? issues : [{ path: "$", message }] };
}

export function toToolError(error: unknown): SignerReviewError {
  if (error instanceof SignerReviewFailure) {
    return { code: error.code, message: error.message, issues: error.issues };
  }
  return fail("malformed_data", "Unable to review this paste. Check the JSON and the referenced rows.");
}
