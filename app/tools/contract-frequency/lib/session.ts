import { runContractFrequency } from "./contractFrequency";
import { SAMPLE_INPUT } from "./sample";
import type { FrequencyState } from "../types";

export interface FrequencySession {
  draft: string;
  state: FrequencyState;
}

export function idleSession(): FrequencySession {
  return { draft: "", state: { status: "idle" } };
}

export function withDraft(session: FrequencySession, draft: string): FrequencySession {
  return { ...session, draft };
}

export function applySubmit(session: FrequencySession, raw: string): FrequencySession {
  const outcome = runContractFrequency(raw);
  if (!outcome.ok) {
    return { draft: raw, state: { status: "error", error: outcome.error } };
  }
  return { draft: raw, state: { status: "success", result: outcome.result } };
}

export function loadSample(): FrequencySession {
  return applySubmit({ draft: SAMPLE_INPUT, state: { status: "idle" } }, SAMPLE_INPUT);
}

/** Clears the draft and every previous result. */
export function resetSession(): FrequencySession {
  return idleSession();
}
