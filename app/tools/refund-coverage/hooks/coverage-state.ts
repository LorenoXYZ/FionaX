import type { RefundCoverageError, RefundCoverageResult } from "@/app/tools/refund-coverage/types";
export type CoverageState = { status: "idle" } | { status: "loading" } | { status: "success"; result: RefundCoverageResult } | { status: "error"; error: RefundCoverageError };
export type CoverageAction = { type: "reset" } | { type: "loading" } | { type: "success"; result: RefundCoverageResult } | { type: "error"; error: RefundCoverageError };
export function coverageState(_state: CoverageState, action: CoverageAction): CoverageState {
  if (action.type === "reset") return { status: "idle" };
  if (action.type === "loading") return { status: "loading" };
  if (action.type === "success") return { status: "success", result: action.result };
  return { status: "error", error: action.error };
}
