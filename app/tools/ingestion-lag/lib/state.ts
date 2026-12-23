import type { Result, ToolError } from "../types";
export type State = { status: "idle" | "loading" | "error" | "success"; raw: string; result?: Result; error?: ToolError };
export type Action = { type: "edit"; raw: string } | { type: "reset" } | { type: "loading" } | { type: "success"; result: Result } | { type: "error"; error: ToolError };
export const initialState: State = { status: "idle", raw: "" };
export function transition(state: State, action: Action): State {
  switch (action.type) {
    case "edit": return { status: "idle", raw: action.raw };
    case "reset": return initialState;
    case "loading": return { status: "loading", raw: state.raw };
    case "success": return { status: "success", raw: state.raw, result: action.result };
    case "error": return { status: "error", raw: state.raw, error: action.error };
  }
}
