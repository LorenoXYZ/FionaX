"use client";

import { useRef, useState } from "react";
import { runHolderConcentration } from "@/app/tools/holder-concentration/lib/holderConcentration";
import { toToolError } from "@/app/tools/holder-concentration/lib/holderConcentration.errors";
import { idleSession, reduceHolderSession, type HolderState, type PanelSession } from "@/app/tools/holder-concentration/lib/holder-state";
import { validateHolderConcentrationInput } from "@/app/tools/holder-concentration/schema";

export function useHolderConcentration() {
  const [session, setSession] = useState<PanelSession>(idleSession);
  const generation = useRef(0);

  function apply(updater: (current: PanelSession) => PanelSession) {
    setSession(updater);
  }

  function setDraft(draft: string) {
    apply((current) => reduceHolderSession(current, { type: "setDraft", draft }));
  }

  function setTopN(topN: string) {
    apply((current) => reduceHolderSession(current, { type: "setTopN", topN }));
  }

  function reset() {
    generation.current += 1;
    setSession({ ...idleSession, state: { status: "idle" } });
  }

  function loadSample() {
    generation.current += 1;
    setSession((current) => reduceHolderSession(current, { type: "loadSample" }));
  }

  async function submit(raw?: string, topN?: string) {
    const current = ++generation.current;
    const draft = raw ?? session.draft;
    const n = topN ?? session.topN;
    setSession((previous) => ({ ...previous, draft, topN: n, state: { status: "loading" } }));

    const validated = validateHolderConcentrationInput(draft, n);
    if (!validated.ok) {
      if (current === generation.current) {
        setSession((previous) => reduceHolderSession({ ...previous, draft, topN: n }, { type: "submitError", error: validated.error }));
      }
      return;
    }

    await new Promise<void>((resolve) => setTimeout(resolve, 0));
    if (current !== generation.current) return;

    try {
      const ran = runHolderConcentration(validated.input);
      if (current !== generation.current) return;
      if (!ran.ok) {
        setSession((previous) => reduceHolderSession(previous, { type: "submitError", error: ran.error }));
        return;
      }
      setSession((previous) => reduceHolderSession(previous, { type: "submitSuccess", result: ran.result }));
    } catch (error) {
      if (current === generation.current) {
        setSession((previous) => reduceHolderSession(previous, { type: "submitError", error: toToolError(error) }));
      }
    }
  }

  return {
    session,
    state: session.state as HolderState,
    setDraft,
    setTopN,
    submit,
    reset,
    loadSample
  };
}
