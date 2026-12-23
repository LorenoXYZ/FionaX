"use client";

import { useState } from "react";
import { CharacterPanel } from "@/components/ui/CharacterPanel";
import { Card } from "@/components/ui/Card";
import { StatusMessage } from "@/components/ui/StatusMessage";
import { copy } from "@/app/tools/fee-trends/copy";
import { FeeTrendsEmptyState } from "@/app/tools/fee-trends/components/FeeTrendsEmptyState";
import { FeeTrendsForm } from "@/app/tools/fee-trends/components/FeeTrendsForm";
import { FeeTrendsResult } from "@/app/tools/fee-trends/components/FeeTrendsResult";
import { useFeeTrends } from "@/app/tools/fee-trends/hooks/useFeeTrends";
import { sampleJson } from "@/app/tools/fee-trends/lib/sample-catalog";

export function FeeTrendsPanel() {
  const { state, submit, reset } = useFeeTrends();
  const [value, setValue] = useState("");
  const [intervalFrom, setIntervalFrom] = useState("");
  const [intervalTo, setIntervalTo] = useState("");

  function handleReset() {
    setValue("");
    setIntervalFrom("");
    setIntervalTo("");
    reset();
  }

  return (
    <div className="mx-auto w-full min-w-0 max-w-5xl space-y-6 px-3 sm:px-0">
      <a href="#fee-trends-results" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4">
        {copy.skipToResults}
      </a>
      <CharacterPanel tone="star" eyebrow={copy.eyebrow} title={copy.title} description={copy.idle} />
      <Card className="space-y-5">
        <FeeTrendsForm
          value={value}
          intervalFrom={intervalFrom}
          intervalTo={intervalTo}
          loading={state.status === "loading"}
          error={state.status === "error" ? state.error.message : undefined}
          onValueChange={(next) => {
            setValue(next);
            if (state.status !== "idle") reset();
          }}
          onIntervalFromChange={(next) => {
            setIntervalFrom(next);
            if (state.status !== "idle") reset();
          }}
          onIntervalToChange={(next) => {
            setIntervalTo(next);
            if (state.status !== "idle") reset();
          }}
          onSubmit={() => {
            void submit(value, intervalFrom, intervalTo);
          }}
          onLoadSample={() => {
            setValue(sampleJson());
            reset();
          }}
          onReset={handleReset}
        />
        {state.status === "idle" ? <FeeTrendsEmptyState /> : null}
        {state.status === "loading" ? (
          <p role="status" aria-live="polite" className="text-sm text-[#68758a]">
            {copy.loading}
          </p>
        ) : null}
        {state.status === "error" ? (
          <div role="alert">
            <StatusMessage type="error" title={copy.errorTitle} description={`${copy.errors[state.error.code]} ${state.error.message}`} />
            {state.error.refs && state.error.refs.length > 0 ? (
              <p className="mt-2 text-sm text-[#9f342d]">
                {copy.refsLabel}: {state.error.refs.join("; ")}
              </p>
            ) : null}
          </div>
        ) : null}
        {state.status === "success" ? <FeeTrendsResult result={state.result} /> : null}
      </Card>
    </div>
  );
}
