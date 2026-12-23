import type { IssuerJournalAction, IssuerJournalState } from "@/app/tools/issuer-journal/types";

export const idleState: IssuerJournalState = { status: "idle" };

/** Idle / loading / success / error machine. Reset drops any previous result. */
export function reduceIssuerJournalState(state: IssuerJournalState, action: IssuerJournalAction): IssuerJournalState {
  switch (action.type) {
    case "submit_start":
      return { status: "loading" };
    case "submit_success":
      return { status: "success", result: action.result };
    case "submit_error":
      return { status: "error", error: action.error };
    case "reset":
      return idleState;
    default:
      return state;
  }
}
