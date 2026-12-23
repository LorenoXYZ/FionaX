"use client";

import { useRef, useState } from "react";
import {
  analyzeDraft,
  idlePanel,
  loadSamplePanel,
  replaceDraftPanel,
  resetPanel,
  type PanelState
} from "../lib/panel-state";

export function usePaymentCalendar() {
  const [state, setState] = useState<PanelState>(idlePanel());
  const generation = useRef(0);

  function setDraft(draft: string) {
    generation.current += 1;
    setState(replaceDraftPanel(draft));
  }

  function loadSample() {
    generation.current += 1;
    setState(loadSamplePanel());
  }

  function reset() {
    generation.current += 1;
    setState(resetPanel());
  }

  function submit() {
    const current = ++generation.current;
    const draft = state.draft;
    setState({ status: "loading", draft, result: null, error: null });
    queueMicrotask(() => {
      if (current !== generation.current) return;
      setState(analyzeDraft(draft));
    });
  }

  return { state, setDraft, loadSample, reset, submit };
}
