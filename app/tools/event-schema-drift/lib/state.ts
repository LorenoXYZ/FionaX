import type { DriftAction, DriftViewState } from "../types";

export function reduceDriftState(state: DriftViewState, action: DriftAction): DriftViewState {
  switch (action.type) {
    case "reset":
      return { status: "idle" };
    case "submit":
      return { status: "loading" };
    case "succeed":
      return { status: "success", result: action.result };
    case "fail":
      return { status: "error", error: action.error };
    default:
      return state;
  }
}

export function panelSection(state: DriftViewState): DriftViewState["status"] {
  return state.status;
}

export function resultRetained(state: DriftViewState): boolean {
  return state.status === "success" || state.status === "error";
}
