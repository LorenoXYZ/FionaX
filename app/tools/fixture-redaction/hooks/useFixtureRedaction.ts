"use client";
import { useReducer } from "react";
import { runFixtureRedaction } from "../lib/fixtureRedaction";
import { toToolError } from "../lib/fixtureRedaction.errors";
import { fixtureReducer, type FixtureState } from "./fixture-state";
export function useFixtureRedaction() {
  const [state, dispatch] = useReducer(fixtureReducer, { status: "idle" } as FixtureState);
  function reset() { dispatch({ type: "reset" }); }
  function submit(raw: string, paths: string) {
    try {
      const mapped = runFixtureRedaction(raw, paths);
      dispatch(mapped.ok ? { type: "success", result: mapped.result } : { type: "error", error: mapped.error });
    } catch { dispatch({ type: "error", error: toToolError() }); }
  }
  return { state, submit, reset };
}
