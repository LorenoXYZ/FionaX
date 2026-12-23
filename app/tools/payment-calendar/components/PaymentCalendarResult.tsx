"use client";

import { useEffect, useState } from "react";
import { copy } from "../copy";
import type { PaymentCalendarResult as Result } from "../types";
import { CalendarFitView } from "./CalendarFitView";
import { PaymentSeriesView } from "./PaymentSeriesView";
import { SampleAnnotation } from "./SampleAnnotation";
import { ValidationIssues } from "./ValidationIssues";
import { ViewTabs, type CalendarView } from "./ViewTabs";

export function PaymentCalendarResult({ result }: { result: Result }) {
  const [view, setView] = useState<CalendarView>("summary");
  const [focusRow, setFocusRow] = useState<number | null>(null);

  function openRow(row: number) {
    setView("detail");
    setFocusRow(row);
  }

  useEffect(() => {
    if (view !== "detail" || focusRow === null) return;
    const row = document.getElementById(`payment-row-${focusRow}`);
    row?.scrollIntoView({ block: "center" });
    if (row instanceof HTMLElement) row.focus();
  }, [view, focusRow]);

  return (
    <section className="min-w-0 space-y-5" aria-label="Payment calendar result">
      <div role="status" className="rounded-md border border-[#cfe0ea] p-3 text-sm">
        <strong>{copy.kinds[result.kind]}</strong>
        <ul className="mt-2 list-disc pl-5 text-[#4e5c73]">
          {result.notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </div>
      {result.issues.length > 0 ? <ValidationIssues issues={result.issues} /> : null}
      <SampleAnnotation />
      {result.kind === "empty" ? null : (
        <>
          <ViewTabs view={view} onChange={setView} />
          {view === "summary" ? (
            <div role="tabpanel" id="panel-summary" aria-labelledby="tab-summary" className="min-w-0">
              <CalendarFitView result={result} onOpenRow={openRow} />
            </div>
          ) : (
            <div role="tabpanel" id="panel-detail" aria-labelledby="tab-detail" className="min-w-0">
              <PaymentSeriesView result={result} highlightRow={focusRow} />
            </div>
          )}
        </>
      )}
    </section>
  );
}
