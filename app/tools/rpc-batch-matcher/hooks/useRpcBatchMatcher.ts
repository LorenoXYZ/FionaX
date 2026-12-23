"use client";
import { useState } from "react";
import { validateRpcBatchInput } from "../schema";
import { runRpcBatchMatcher } from "../lib/rpcBatchMatcher";
import { toToolError } from "../lib/rpcBatchMatcher.errors";
import type { MatchResult, RawInput, ToolError } from "../types";
export type MatcherState = { status: "idle" } | { status: "error"; error: ToolError } | { status: "success"; result: MatchResult };
export const idleState = (): MatcherState => ({ status: "idle" });
export function evaluate(raw: RawInput): MatcherState {
  try {
    const parsed = validateRpcBatchInput(raw);
    return parsed.ok ? { status: "success", result: runRpcBatchMatcher(parsed.input) } : { status: "error", error: parsed.error };
  } catch {
    return { status: "error", error: toToolError() };
  }
}
export function useRpcBatchMatcher() {
  const [state, setState] = useState<MatcherState>(idleState);
  return { state, submit: (raw: RawInput) => setState(evaluate(raw)), reset: () => setState(idleState()) };
}
