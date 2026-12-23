"use client";

import { useState, type KeyboardEvent, type ReactNode } from "react";

const TABS = [
  { id: "summary", label: "Summary" },
  { id: "detail", label: "Detail" }
] as const;

type TabId = (typeof TABS)[number]["id"];

interface Props {
  summary: ReactNode;
  detail: ReactNode;
}

export function JournalViewSwitch({ summary, detail }: Props) {
  const [tab, setTab] = useState<TabId>("summary");

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const index = TABS.findIndex((item) => item.id === tab);
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      setTab(TABS[(index + 1) % TABS.length].id);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      setTab(TABS[(index - 1 + TABS.length) % TABS.length].id);
    } else if (event.key === "Home") {
      event.preventDefault();
      setTab("summary");
    } else if (event.key === "End") {
      event.preventDefault();
      setTab("detail");
    }
  }

  return (
    <div className="space-y-4">
      <div
        role="tablist"
        aria-label="Journal summary and detail"
        className="flex flex-col gap-2 sm:flex-row"
        onKeyDown={onKeyDown}
      >
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            id={`issuer-journal-tab-${item.id}`}
            aria-selected={tab === item.id}
            aria-controls={`issuer-journal-panel-${item.id}`}
            tabIndex={tab === item.id ? 0 : -1}
            className={`min-h-11 rounded-md border px-4 py-2 text-sm font-extrabold ${tab === item.id ? "border-[#ff8b7a] bg-[#fff0ee]" : "border-[#cfe0ea] bg-white"}`}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div
        role="tabpanel"
        id="issuer-journal-panel-summary"
        aria-labelledby="issuer-journal-tab-summary"
        hidden={tab !== "summary"}
      >
        {summary}
      </div>
      <div
        role="tabpanel"
        id="issuer-journal-panel-detail"
        aria-labelledby="issuer-journal-tab-detail"
        hidden={tab !== "detail"}
      >
        {detail}
      </div>
    </div>
  );
}
