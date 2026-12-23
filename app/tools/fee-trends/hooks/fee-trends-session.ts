import { toToolError } from "@/app/tools/fee-trends/lib/feeTrends.errors";
import { runFeeTrends } from "@/app/tools/fee-trends/lib/feeTrends";
import type { FeeTrendsState } from "@/app/tools/fee-trends/types";

export interface FeeTrendsSession {
  getState: () => FeeTrendsState;
  submit: (raw: string, intervalFrom?: string, intervalTo?: string) => FeeTrendsState;
  reset: () => FeeTrendsState;
}

export function createFeeTrendsSession(): FeeTrendsSession {
  let state: FeeTrendsState = { status: "idle" };
  let generation = 0;

  return {
    getState: () => state,
    submit(raw, intervalFrom = "", intervalTo = "") {
      generation += 1;
      const current = generation;
      state = { status: "loading" };
      try {
        const result = runFeeTrends({ raw, intervalFrom, intervalTo });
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
