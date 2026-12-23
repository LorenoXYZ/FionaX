"use client";

import { useRef } from "react";
import { copy } from "../copy";

export type CalendarView = "summary" | "detail";

export function ViewTabs({
  view,
  onChange
}: {
  view: CalendarView;
  onChange: (view: CalendarView) => void;
}) {
  const summaryRef = useRef<HTMLButtonElement>(null);
  const detailRef = useRef<HTMLButtonElement>(null);

  function select(next: CalendarView) {
    onChange(next);
    queueMicrotask(() => {
      (next === "summary" ? summaryRef : detailRef).current?.focus();
    });
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      select(view === "summary" ? "detail" : "summary");
    }
    if (event.key === "Home") {
      event.preventDefault();
      select("summary");
    }
    if (event.key === "End") {
      event.preventDefault();
      select("detail");
    }
  }

  return (
    <div
      role="tablist"
      aria-label="Calendar views"
      className="flex flex-wrap gap-2"
      onKeyDown={onKeyDown}
    >
      <button
        ref={summaryRef}
        type="button"
        role="tab"
        id="tab-summary"
        aria-controls="panel-summary"
        aria-selected={view === "summary"}
        tabIndex={view === "summary" ? 0 : -1}
        className="min-h-11 rounded-md border border-black/10 px-4 py-2 text-sm font-extrabold"
        onClick={() => onChange("summary")}
      >
        {copy.summaryTab}
      </button>
      <button
        ref={detailRef}
        type="button"
        role="tab"
        id="tab-detail"
        aria-controls="panel-detail"
        aria-selected={view === "detail"}
        tabIndex={view === "detail" ? 0 : -1}
        className="min-h-11 rounded-md border border-black/10 px-4 py-2 text-sm font-extrabold"
        onClick={() => onChange("detail")}
      >
        {copy.detailTab}
      </button>
    </div>
  );
}
