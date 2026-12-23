"use client";
import { useReducer, useRef } from "react";
import { validateRefundCoverageInput } from "@/app/tools/refund-coverage/schema";
import { runRefundCoverage } from "@/app/tools/refund-coverage/lib/refundCoverage";
import { toToolError } from "@/app/tools/refund-coverage/lib/refundCoverage.errors";
import { coverageState } from "@/app/tools/refund-coverage/hooks/coverage-state";
export function useRefundCoverage() {
  const [state, dispatch] = useReducer(coverageState, { status: "idle" });
  const generation = useRef(0);
  function reset() { generation.current++; dispatch({ type: "reset" }); }
  async function submit(raw: string) {
    const current = ++generation.current;
    const parsed = validateRefundCoverageInput(raw);
    if (!parsed.ok) { dispatch({ type: "error", error: parsed.error }); return; }
    dispatch({ type: "loading" });
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
    if (current !== generation.current) return;
    try { dispatch({ type: "success", result: runRefundCoverage(parsed.input) }); }
    catch (error) { dispatch({ type: "error", error: toToolError(error) }); }
  }
  return { state, submit, reset };
}
