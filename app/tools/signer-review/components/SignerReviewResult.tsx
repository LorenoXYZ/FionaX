"use client";

import { useRef, useState } from "react";
import { ActivityWindowsView } from "@/app/tools/signer-review/components/ActivityWindowsView";
import { IncompleteNotice } from "@/app/tools/signer-review/components/IncompleteNotice";
import { SignerReviewSummary } from "@/app/tools/signer-review/components/SignerReviewSummary";
import { UsageIndexView } from "@/app/tools/signer-review/components/UsageIndexView";
import { copy } from "@/app/tools/signer-review/copy";
import type { SignerReviewResult as Result } from "@/app/tools/signer-review/types";

export function SignerReviewResult({ result }: { result: Result }) {
  const [view, setView] = useState<"summary" | "detail">("summary");
  const [selectedRow, setSelectedRow] = useState<number | null>(result.joined[0]?.signerRow ?? null);
  const summaryTab = useRef<HTMLButtonElement>(null);
  const detailTab = useRef<HTMLButtonElement>(null);

  function selectView(next: "summary" | "detail") {
    setView(next);
    queueMicrotask(() => {
      (next === "summary" ? summaryTab : detailTab).current?.focus();
    });
  }

  return (
    <div className="space-y-5">
      <p role="status" className="text-sm text-[#4e5c73]">
        {result.kind === "complete" ? copy.complete : copy.incomplete}
      </p>
      {result.kind === "incomplete" ? <IncompleteNotice reasons={result.incompleteReasons} /> : null}
      <div
        role="tablist"
        aria-label="Review views"
        className="flex flex-col gap-2 sm:flex-row"
        onKeyDown={(event) => {
          if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
            event.preventDefault();
            selectView(view === "summary" ? "detail" : "summary");
          }
          if (event.key === "Home") {
            event.preventDefault();
            selectView("summary");
          }
          if (event.key === "End") {
            event.preventDefault();
            selectView("detail");
          }
        }}
      >
        <button
          ref={summaryTab}
          type="button"
          role="tab"
          id="signer-review-tab-summary"
          aria-selected={view === "summary"}
          tabIndex={view === "summary" ? 0 : -1}
          className="rounded-md border border-[#cfe0ea] px-3 py-2 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-[#8edcf4]"
          onClick={() => selectView("summary")}
        >
          {copy.summaryTab}
        </button>
        <button
          ref={detailTab}
          type="button"
          role="tab"
          id="signer-review-tab-detail"
          aria-selected={view === "detail"}
          tabIndex={view === "detail" ? 0 : -1}
          className="rounded-md border border-[#cfe0ea] px-3 py-2 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-[#8edcf4]"
          onClick={() => selectView("detail")}
        >
          {copy.detailTab}
        </button>
      </div>
      {view === "summary" ? <SignerReviewSummary result={result} /> : <UsageIndexView index={result.index} />}
      <ActivityWindowsView
        groups={result.groups}
        selectedRow={selectedRow}
        onSelect={(row) => {
          setSelectedRow(row);
          setView("detail");
        }}
      />
      <ul className="list-disc space-y-1 pl-5 text-xs text-[#5d6b82]">
        {result.notes.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>
    </div>
  );
}
