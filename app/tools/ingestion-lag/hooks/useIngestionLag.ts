"use client";
import { useReducer, useRef } from "react";
import { validateIngestionLagInput } from "../schema";
import { runIngestionLag } from "../lib/ingestionLag";
import { toToolError } from "../lib/ingestionLag.errors";
import { sampleInput } from "../lib/sample";
import { readLocalInput } from "../lib/file-input";
import { initialState, transition } from "../lib/state";

export function useIngestionLag() {
  const [state, dispatch] = useReducer(transition, initialState);
  const generation = useRef(0);
  function edit(raw: string) { generation.current++; dispatch({ type: "edit", raw }); }
  function reset() { generation.current++; dispatch({ type: "reset" }); }
  function loadSample() { edit(sampleInput); }
  async function loadFile(file: File) {
    const current = ++generation.current;
    dispatch({ type: "reset" });
    try {
      const raw = await readLocalInput(file);
      if (current === generation.current) dispatch({ type: "edit", raw });
    } catch (error) {
      if (current === generation.current) dispatch({ type: "error", error: toToolError(error) });
    }
  }
  async function submit() {
    const current = ++generation.current;
    const checked = validateIngestionLagInput(state.raw);
    if (!checked.ok) { dispatch({ type: "error", error: checked.error }); return; }
    dispatch({ type: "loading" });
    await Promise.resolve();
    if (current !== generation.current) return;
    try { dispatch({ type: "success", result: runIngestionLag(checked.input) }); }
    catch (error) { dispatch({ type: "error", error: toToolError(error) }); }
  }
  return { state, edit, reset, loadSample, loadFile, submit };
}
