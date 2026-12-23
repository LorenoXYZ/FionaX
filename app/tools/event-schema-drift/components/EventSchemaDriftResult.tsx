import { copy } from "../copy";
import { a11y } from "../lib/a11y";
import { formatCount, formatLedger, formatOutcome } from "../lib/format";
import type { DriftResult } from "../types";
import { EventShapesView } from "./EventShapesView";
import { OutcomeNotice } from "./OutcomeNotice";
import { VariantDiffView } from "./VariantDiffView";

export function EventSchemaDriftResult({ result }: { result: DriftResult }) {
  return (
    <div className="min-w-0 max-w-full space-y-5">
      <OutcomeNotice result={result} />
      <section
        id={a11y.summaryId}
        tabIndex={0}
        aria-labelledby={`${a11y.summaryId}-title`}
        className="min-w-0 max-w-full space-y-2 rounded-md border border-[#cfe0ea] p-3 outline-none focus-visible:ring-2 focus-visible:ring-[#8edcf4]"
      >
        <h2 id={`${a11y.summaryId}-title`} className="text-base font-bold text-[#172033]">
          {copy.summaryTitle}
        </h2>
        <p className="text-sm text-[#172033]">{formatOutcome(result.outcome)}</p>
        <p className="text-sm text-[#4e5c73]">
          {result.network} · baseline {formatLedger(result.baseline.startLedger)}–{formatLedger(result.baseline.endLedger)} ·
          comparison {formatLedger(result.comparison.startLedger)}–{formatLedger(result.comparison.endLedger)}
        </p>
        <ul className="grid gap-1 text-sm text-[#4e5c73] sm:grid-cols-2">
          <li>{formatCount(result.summary.contracts, "contract")}</li>
          <li>{formatCount(result.summary.families, "family")}</li>
          <li>{formatCount(result.summary.driftedFamilies, "drifted family")}</li>
          <li>
            {result.summary.baselineEvents} baseline / {result.summary.comparisonEvents} comparison events
          </li>
        </ul>
        <ul className="list-disc space-y-1 pl-5 text-sm text-[#5d6b82]">
          {result.notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </section>
      <div className="grid min-w-0 gap-4 lg:grid-cols-2">
        <EventShapesView result={result} />
        <VariantDiffView result={result} />
      </div>
    </div>
  );
}
