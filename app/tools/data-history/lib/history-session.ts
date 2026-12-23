import { runDataHistory } from "./dataHistory";
import { toFieldErrors } from "./dataHistory.errors";
import { validateDataHistoryInput } from "../schema";
import type { DataHistoryState } from "../types";

export function idleHistoryState(): DataHistoryState {
  return { status: "idle" };
}

/** Pure submit path used by the hook and by reset tests. */
export function submitHistoryInput(raw: string): DataHistoryState {
  const parsed = validateDataHistoryInput(raw);
  if (!parsed.ok) return { status: "error", errors: parsed.errors };
  try {
    return { status: "success", result: runDataHistory(parsed.document) };
  } catch (error) {
    return { status: "error", errors: toFieldErrors(error) };
  }
}

export function createHistorySession() {
  let state: DataHistoryState = idleHistoryState();
  let generation = 0;

  return {
    getState: () => state,
    submit(raw: string) {
      generation += 1;
      state = submitHistoryInput(raw);
      return state;
    },
    reset() {
      generation += 1;
      state = idleHistoryState();
      return state;
    },
    getGeneration: () => generation
  };
}
