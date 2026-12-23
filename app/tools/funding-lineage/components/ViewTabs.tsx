"use client";

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";

const TABS = [
  { id: "summary", label: "Summary" },
  { id: "graph", label: "Creation graph" },
  { id: "paths", label: "Funding paths" }
] as const;

type TabId = (typeof TABS)[number]["id"];

interface Props {
  summary: ReactNode;
  graph: ReactNode;
  paths: ReactNode;
}

export function ViewTabs({ summary, graph, paths }: Props) {
  const [active, setActive] = useState<TabId>("summary");
  const tabRefs = useRef<Record<TabId, HTMLButtonElement | null>>({
    summary: null,
    graph: null,
    paths: null
  });

  function selectTab(id: TabId) {
    setActive(id);
    tabRefs.current[id]?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const index = TABS.findIndex((tab) => tab.id === active);
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      selectTab(TABS[(index + 1) % TABS.length].id);
    }
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      selectTab(TABS[(index - 1 + TABS.length) % TABS.length].id);
    }
    if (event.key === "Home") {
      event.preventDefault();
      selectTab("summary");
    }
    if (event.key === "End") {
      event.preventDefault();
      selectTab("paths");
    }
  }

  const panels: Record<TabId, ReactNode> = { summary, graph, paths };

  return (
    <div className="space-y-4">
      <div
        role="tablist"
        aria-label="Funding lineage views"
        className="flex flex-wrap gap-2"
        onKeyDown={onKeyDown}
      >
        {TABS.map((tab) => (
          <button
            key={tab.id}
            ref={(node) => {
              tabRefs.current[tab.id] = node;
            }}
            type="button"
            role="tab"
            id={`tab-${tab.id}`}
            aria-selected={active === tab.id}
            aria-controls={`panel-${tab.id}`}
            tabIndex={active === tab.id ? 0 : -1}
            className={`min-h-11 rounded-md border px-3 py-2 text-sm font-extrabold ${
              active === tab.id ? "border-[#146783] bg-[#e0f6ff] text-[#146783]" : "border-[#cfe0ea] bg-white text-[#172033]"
            }`}
            onClick={() => setActive(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {TABS.map((tab) => (
        <div
          key={tab.id}
          role="tabpanel"
          id={`panel-${tab.id}`}
          aria-labelledby={`tab-${tab.id}`}
          hidden={active !== tab.id}
          tabIndex={0}
        >
          {panels[tab.id]}
        </div>
      ))}
      <details className="rounded-md border border-[#cfe0ea] p-3 md:hidden">
        <summary className="cursor-pointer text-sm font-extrabold">Open all views on a small screen</summary>
        <div className="mt-3 space-y-4">
          {summary}
          {graph}
          {paths}
        </div>
      </details>
    </div>
  );
}
