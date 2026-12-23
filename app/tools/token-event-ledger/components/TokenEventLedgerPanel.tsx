"use client";

import { useState } from "react";
import { CharacterPanel } from "@/components/ui/CharacterPanel";
import { Card } from "@/components/ui/Card";
import { copy } from "@/app/tools/token-event-ledger/copy";
import { TokenEventLedgerEmptyState } from "@/app/tools/token-event-ledger/components/TokenEventLedgerEmptyState";
import { TokenEventLedgerForm } from "@/app/tools/token-event-ledger/components/TokenEventLedgerForm";
import { TokenEventLedgerResult } from "@/app/tools/token-event-ledger/components/TokenEventLedgerResult";
import { ValidationIssues } from "@/app/tools/token-event-ledger/components/ValidationIssues";
import { useTokenEventLedger } from "@/app/tools/token-event-ledger/hooks/useTokenEventLedger";
import { sampleJson } from "@/app/tools/token-event-ledger/lib/sample-catalog";

export function TokenEventLedgerPanel() {
  const { state, submit, reset } = useTokenEventLedger();
  const [value, setValue] = useState("");
  const [account, setAccount] = useState("");

  function handleReset() {
    setValue("");
    setAccount("");
    reset();
  }

  return (
    <div className="mx-auto w-full min-w-0 max-w-5xl space-y-6 px-3 sm:px-0">
      <a
        href="#token-event-ledger-results"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4"
      >
        {copy.skipToResults}
      </a>
      <CharacterPanel tone="star" eyebrow={copy.eyebrow} title={copy.title} description={copy.idle} />
      <Card className="min-w-0 space-y-5">
        <TokenEventLedgerForm
          value={value}
          account={account}
          loading={state.status === "loading"}
          error={state.status === "error" ? state.error.message : undefined}
          onValueChange={(next) => {
            setValue(next);
            if (state.status !== "idle") reset();
          }}
          onAccountChange={(next) => {
            setAccount(next);
            if (state.status !== "idle") reset();
          }}
          onSubmit={() => {
            void submit(value, account);
          }}
          onLoadSample={() => {
            setValue(sampleJson());
            setAccount("");
            reset();
          }}
          onReset={handleReset}
        />
        {state.status === "idle" ? <TokenEventLedgerEmptyState /> : null}
        {state.status === "loading" ? (
          <p role="status" aria-live="polite" className="text-sm text-[#68758a]">
            {copy.loading}
          </p>
        ) : null}
        {state.status === "error" ? <ValidationIssues error={state.error} /> : null}
        {state.status === "success" ? <TokenEventLedgerResult result={state.result} /> : null}
      </Card>
    </div>
  );
}
