import type { DataHistoryResult as Result } from "../types";
import { DataWritesView } from "./DataWritesView";
import { HistorySummary } from "./HistorySummary";
import { OutcomeNotice } from "./OutcomeNotice";
import { ValueHistoryView } from "./ValueHistoryView";

export function DataHistoryResult({ result }: { result: Result }) {
  return (
    <div className="space-y-5">
      <OutcomeNotice outcome={result.outcome} />
      <HistorySummary result={result} />
      <DataWritesView result={result} />
      <ValueHistoryView result={result} />
    </div>
  );
}
