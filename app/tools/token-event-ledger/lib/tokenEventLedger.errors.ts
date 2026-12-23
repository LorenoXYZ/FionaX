import { copy } from "@/app/tools/token-event-ledger/copy";
import type { TokenEventLedgerError } from "@/app/tools/token-event-ledger/types";

export class TokenEventLedgerFailure extends Error {
  constructor(
    readonly code: TokenEventLedgerError["code"],
    message: string,
    readonly refs: string[] = []
  ) {
    super(message);
    this.name = "TokenEventLedgerFailure";
  }
}

export function toToolError(error: unknown): TokenEventLedgerError {
  if (error instanceof TokenEventLedgerFailure) {
    return { code: error.code, message: error.message, refs: error.refs };
  }
  if (error instanceof Error) {
    return { code: "malformed_data", message: error.message };
  }
  return { code: "malformed_data", message: copy.errors.malformed_data };
}

export function fail(
  code: TokenEventLedgerError["code"],
  message: string,
  refs: string[] = []
): never {
  throw new TokenEventLedgerFailure(code, message, refs);
}

export function malformed(message: string, refs: string[]): TokenEventLedgerFailure {
  return new TokenEventLedgerFailure("malformed_data", message, refs);
}
