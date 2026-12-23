import { toToolError } from "@/app/tools/token-event-ledger/lib/tokenEventLedger.errors";
import { runTokenEventLedger } from "@/app/tools/token-event-ledger/lib/tokenEventLedger";
import type { TokenEventLedgerState } from "@/app/tools/token-event-ledger/types";

export interface TokenEventLedgerSession {
  getState: () => TokenEventLedgerState;
  submit: (raw: string, account?: string) => TokenEventLedgerState;
  reset: () => TokenEventLedgerState;
}

export function createTokenEventLedgerSession(): TokenEventLedgerSession {
  let state: TokenEventLedgerState = { status: "idle" };
  let generation = 0;

  return {
    getState: () => state,
    submit(raw, account = "") {
      generation += 1;
      const current = generation;
      state = { status: "loading" };
      try {
        const result = runTokenEventLedger({ raw, account });
        if (current === generation) {
          state = { status: "success", result };
        }
      } catch (error) {
        if (current === generation) {
          state = { status: "error", error: toToolError(error) };
        }
      }
      return state;
    },
    reset() {
      generation += 1;
      state = { status: "idle" };
      return state;
    }
  };
}
