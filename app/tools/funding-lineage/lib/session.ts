import { validateFundingLineageInput, type FormValues } from "../schema";
import type { FundingLineageError, FundingLineageResult } from "../types";
import { runFundingLineage } from "./fundingLineage";
import { toToolError } from "./fundingLineage.errors";

export type FundingLineageState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; error: FundingLineageError }
  | { status: "empty"; result: FundingLineageResult }
  | { status: "success"; result: FundingLineageResult };

/**
 * In-memory session used by the hook.
 * Reset increments the generation so a stale result cannot return.
 */
export function createFundingLineageSession() {
  let generation = 0;
  let state: FundingLineageState = { status: "idle" };

  function getState(): FundingLineageState {
    return state;
  }

  function reset(): void {
    generation += 1;
    state = { status: "idle" };
  }

  function submit(values: FormValues): FundingLineageState {
    const current = ++generation;
    try {
      const input = validateFundingLineageInput(values);
      const result = runFundingLineage(input);
      if (current !== generation) return state;
      state = result.status === "empty" ? { status: "empty", result } : { status: "success", result };
    } catch (error) {
      if (current !== generation) return state;
      state = { status: "error", error: toToolError(error) };
    }
    return state;
  }

  function beginSubmit(): number {
    state = { status: "loading" };
    return ++generation;
  }

  function finishSubmit(token: number, values: FormValues): FundingLineageState {
    if (token !== generation) return state;
    try {
      const input = validateFundingLineageInput(values);
      const result = runFundingLineage(input);
      if (token !== generation) return state;
      state = result.status === "empty" ? { status: "empty", result } : { status: "success", result };
    } catch (error) {
      if (token !== generation) return state;
      state = { status: "error", error: toToolError(error) };
    }
    return state;
  }

  return { getState, reset, submit, beginSubmit, finishSubmit };
}
