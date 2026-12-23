import type { RedactionResult, ToolError } from "../types";
export type FixtureState = { status: "idle" } | { status: "success"; result: RedactionResult } | { status: "error"; error: ToolError };
export type FixtureAction = { type: "reset" } | { type: "success"; result: RedactionResult } | { type: "error"; error: ToolError };
export function fixtureReducer(_state: FixtureState, action: FixtureAction): FixtureState {
  if (action.type === "reset") return { status: "idle" };
  if (action.type === "success") return { status: "success", result: action.result };
  return { status: "error", error: action.error };
}
