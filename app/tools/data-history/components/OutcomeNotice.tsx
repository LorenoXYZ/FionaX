import { copy } from "../copy";
import type { HistoryOutcome } from "../types";

export function OutcomeNotice({ outcome }: { outcome: HistoryOutcome }) {
  if (outcome === "empty") {
    return <p role="status" className="rounded-md border border-[#cfe0ea] bg-white p-3 text-sm">{copy.emptyResult}</p>;
  }
  if (outcome === "incomplete") {
    return <p role="status" className="rounded-md border border-[#ffc3a8] bg-[#fff2e9] p-3 text-sm">{copy.incomplete}</p>;
  }
  return <p role="status" className="rounded-md border border-[#70c7a7] bg-[#e1f8ef] p-3 text-sm">{copy.reconstructed}</p>;
}
