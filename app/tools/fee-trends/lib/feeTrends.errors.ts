import { copy } from "@/app/tools/fee-trends/copy";
import type { FeeTrendsError } from "@/app/tools/fee-trends/types";

export class FeeTrendsFailure extends Error {
  constructor(
    readonly code: FeeTrendsError["code"],
    message: string,
    readonly refs: string[] = []
  ) {
    super(message);
    this.name = "FeeTrendsFailure";
  }
}

export function toToolError(error: unknown): FeeTrendsError {
  if (error instanceof FeeTrendsFailure) {
    return { code: error.code, message: error.message, refs: error.refs };
  }
  if (error instanceof Error) {
    return { code: "malformed_data", message: error.message };
  }
  return { code: "malformed_data", message: copy.errors.malformed_data };
}

export function malformed(message: string, refs: string[]): FeeTrendsFailure {
  return new FeeTrendsFailure("malformed_data", message, refs);
}
