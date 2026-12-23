import { toToolError } from "./eventSchemaDrift.errors";
import { runEventSchemaDrift } from "./eventSchemaDrift";
import { SAMPLE_JSON } from "./sample";
import { reduceDriftState } from "./state";
import type { DriftViewState } from "../types";

export interface DriftSession {
  input: string;
  state: DriftViewState;
}

export function createDriftSession(): DriftSession {
  return { input: "", state: { status: "idle" } };
}

export function replaceSessionInput(session: DriftSession, raw: string): DriftSession {
  return { ...session, input: raw };
}

export function submitSession(session: DriftSession): DriftSession {
  const loading = { input: session.input, state: reduceDriftState(session.state, { type: "submit" }) };
  try {
    const result = runEventSchemaDrift(loading.input);
    return { input: loading.input, state: reduceDriftState(loading.state, { type: "succeed", result }) };
  } catch (error) {
    return { input: loading.input, state: reduceDriftState(loading.state, { type: "fail", error: toToolError(error) }) };
  }
}

export function loadSampleSession(session: DriftSession): DriftSession {
  return submitSession(replaceSessionInput(session, SAMPLE_JSON));
}

export function resetSession(): DriftSession {
  return createDriftSession();
}
