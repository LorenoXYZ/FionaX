"use client";

import { useRef, useState } from "react";
import { SAMPLE_JSON } from "../lib/sample";
import {
  createDriftSession,
  loadSampleSession,
  replaceSessionInput,
  resetSession,
  submitSession,
  type DriftSession
} from "../lib/session";

export function useEventSchemaDrift() {
  const [session, setSession] = useState<DriftSession>(createDriftSession);
  const generation = useRef(0);

  function submit(raw: string) {
    const token = ++generation.current;
    const next = replaceSessionInput(session, raw);
    setSession({ input: raw, state: { status: "loading" } });
    queueMicrotask(() => {
      if (token !== generation.current) return;
      setSession(submitSession(next));
    });
  }

  function loadSample() {
    const token = ++generation.current;
    setSession({ input: SAMPLE_JSON, state: { status: "loading" } });
    queueMicrotask(() => {
      if (token !== generation.current) return;
      setSession(loadSampleSession(createDriftSession()));
    });
  }

  function reset() {
    generation.current += 1;
    setSession(resetSession());
  }

  function setInput(raw: string) {
    setSession((current) => replaceSessionInput(current, raw));
  }

  return { state: session.state, input: session.input, submit, loadSample, reset, setInput };
}
