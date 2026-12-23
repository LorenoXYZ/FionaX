import { copy } from "../copy";
import { formatSeriesTitle, formatTolerance, shortenKey } from "../lib/format";
import type { PaymentCalendarResult } from "../types";

/** Derived calendar findings, each linked back to the source payment row. */
export function CalendarFitView({
  result,
  onOpenRow
}: {
  result: PaymentCalendarResult;
  onOpenRow?: (row: number) => void;
}) {
  if (result.series.length === 0) {
    return (
      <section aria-labelledby="calendar-heading" className="space-y-3">
        <h2 id="calendar-heading" className="text-lg font-black text-[#172033]">
          {copy.calendarHeading}
        </h2>
        <p className="text-sm text-[#68758a]">{copy.emptyResult}</p>
      </section>
    );
  }

  return (
    <section aria-labelledby="calendar-heading" className="min-w-0 space-y-4">
      <h2 id="calendar-heading" className="text-lg font-black text-[#172033]">
        {copy.calendarHeading}
      </h2>
      <p className="text-sm text-[#4e5c73]">Matching window: {formatTolerance(result.utcToleranceMs)}.</p>
      <div className="grid min-w-0 gap-4 md:grid-cols-2">
        {result.series.map((series) => (
          <article key={series.key} className="min-w-0 overflow-hidden rounded-md border border-[#cfe0ea] bg-white/80 p-4">
            <h3 className="break-all text-sm font-extrabold text-[#172033]">{formatSeriesTitle(series)}</h3>
            <p className="mt-1 break-all text-sm text-[#4e5c73]">
              {copy.patterns[series.pattern]}
              {series.assetIssuer ? ` · issuer ${shortenKey(series.assetIssuer)}` : " · native XLM"}
            </p>
            {series.incomplete ? <p className="mt-2 text-sm text-[#9a513f]">{copy.incomplete}</p> : null}
            <ul className="mt-3 space-y-1 text-sm">
              {series.occurrences.map((occurrence) => (
                <li key={`${series.key}-${occurrence.at}-${occurrence.sourceId}`}>
                  {occurrence.sourceRow ? (
                    <a
                      className="underline"
                      href={`#payment-row-${occurrence.sourceRow}`}
                      onClick={(event) => {
                        if (!onOpenRow) return;
                        event.preventDefault();
                        onOpenRow(occurrence.sourceRow!);
                      }}
                    >
                      Row {occurrence.sourceRow}
                    </a>
                  ) : null}{" "}
                  {occurrence.at}
                </li>
              ))}
              {series.skipped.map((period) => (
                <li key={`${series.key}-skip-${period.expectedAt}`}>
                  {copy.skipped}: {period.expectedAt}
                </li>
              ))}
              {series.nextEstimates.map((estimate) => (
                <li key={`${series.key}-est-${estimate.at}`}>
                  {copy.estimates}: {estimate.at}
                </li>
              ))}
            </ul>
            {series.notes.length > 0 ? (
              <ul className="mt-3 list-disc pl-5 text-xs text-[#68758a]">
                {series.notes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            ) : null}
          </article>
        ))}
      </div>
    </section>
  );
}
