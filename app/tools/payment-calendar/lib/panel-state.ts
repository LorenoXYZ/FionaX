import { SAMPLE_EXPORT } from "./sample-export";
import { analyzeExport } from "./paymentCalendar";
import { toToolError } from "./paymentCalendar.errors";
import type { PaymentCalendarError, PaymentCalendarResult } from "../types";

export type PanelStatus = "idle" | "loading" | "error" | "success";

export interface PanelState {
  status: PanelStatus;
  draft: string;
  result: PaymentCalendarResult | null;
  error: PaymentCalendarError | null;
}

export function idlePanel(draft = ""): PanelState {
  return { status: "idle", draft, result: null, error: null };
}

/** Load the annotated sample and drop any previous result. */
export function loadSamplePanel(): PanelState {
  return idlePanel(SAMPLE_EXPORT);
}

/** Replace the draft and drop any previous result so stale calendars cannot linger. */
export function replaceDraftPanel(draft: string): PanelState {
  return idlePanel(draft);
}

export function resetPanel(): PanelState {
  return idlePanel("");
}

export function analyzeDraft(draft: string): PanelState {
  try {
    const result = analyzeExport(draft);
    return { status: "success", draft, result, error: null };
  } catch (error) {
    return { status: "error", draft, result: null, error: toToolError(error) };
  }
}
