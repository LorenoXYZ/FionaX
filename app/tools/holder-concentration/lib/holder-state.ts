import { DEFAULT_TOP_N } from "@/app/tools/holder-concentration/lib/limits";
import { SAMPLE_JSON } from "@/app/tools/holder-concentration/lib/sample";
import type { HolderConcentrationError, HolderConcentrationResult } from "@/app/tools/holder-concentration/types";

export type HolderState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; result: HolderConcentrationResult }
  | { status: "error"; error: HolderConcentrationError };

export interface PanelSession {
  draft: string;
  topN: string;
  state: HolderState;
}

export type HolderAction =
  | { type: "setDraft"; draft: string }
  | { type: "setTopN"; topN: string }
  | { type: "loadSample" }
  | { type: "submitStart" }
  | { type: "submitSuccess"; result: HolderConcentrationResult }
  | { type: "submitError"; error: HolderConcentrationError }
  | { type: "reset" };

export const idleSession: PanelSession = {
  draft: "",
  topN: String(DEFAULT_TOP_N),
  state: { status: "idle" }
};

export function reduceHolderSession(session: PanelSession, action: HolderAction): PanelSession {
  switch (action.type) {
    case "setDraft":
      return { ...session, draft: action.draft };
    case "setTopN":
      return { ...session, topN: action.topN };
    case "loadSample":
      return { ...session, draft: SAMPLE_JSON, state: { status: "idle" } };
    case "submitStart":
      return { ...session, state: { status: "loading" } };
    case "submitSuccess":
      return { ...session, state: { status: "success", result: action.result } };
    case "submitError":
      return { ...session, state: { status: "error", error: action.error } };
    case "reset":
      return { ...idleSession };
    default:
      return session;
  }
}
