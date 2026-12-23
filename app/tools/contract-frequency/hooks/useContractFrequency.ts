"use client";

import { useRef, useState } from "react";
import { applySubmit, idleSession, loadSample, resetSession, withDraft, type FrequencySession } from "../lib/session";
import { SAMPLE_INPUT } from "../lib/sample";
import type { FrequencyState } from "../types";

export function useContractFrequency() {
  const [session, setSession] = useState<FrequencySession>(idleSession);
  const generation = useRef(0);

  function submit(raw: string) {
    const token = ++generation.current;
    setSession({ draft: raw, state: { status: "loading" } });
    window.setTimeout(() => {
      if (token !== generation.current) return;
      setSession(applySubmit({ draft: raw, state: { status: "loading" } }, raw));
    }, 0);
  }

  function onDraftChange(draft: string) {
    setSession((current) => withDraft(current, draft));
  }

  function onLoadSample() {
    const token = ++generation.current;
    setSession({ draft: SAMPLE_INPUT, state: { status: "loading" } });
    window.setTimeout(() => {
      if (token !== generation.current) return;
      setSession(loadSample());
    }, 0);
  }

  function reset() {
    generation.current += 1;
    setSession(resetSession());
  }

  const state: FrequencyState = session.state;
  return { draft: session.draft, state, submit, onDraftChange, onLoadSample, reset };
}
