import type { RefundCoverageError } from "@/app/tools/refund-coverage/types";
import { copy } from "@/app/tools/refund-coverage/copy";
export function toToolError(error: unknown): RefundCoverageError {
  return { code: "invalid_input", message: error instanceof Error ? error.message : copy.validation.calculationFallback };
}
