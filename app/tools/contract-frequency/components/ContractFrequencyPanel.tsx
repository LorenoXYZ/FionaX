"use client";

import { CharacterPanel } from "@/components/ui/CharacterPanel";
import { Card } from "@/components/ui/Card";
import { copy } from "../copy";
import { useContractFrequency } from "../hooks/useContractFrequency";
import { ContractFrequencyForm } from "./ContractFrequencyForm";
import { ContractFrequencyResult } from "./ContractFrequencyResult";
import { ContractFrequencyEmptyState } from "./ContractFrequencyEmptyState";
import { SampleControls } from "./SampleControls";
import { ValidationNotice } from "./ValidationNotice";

export function ContractFrequencyPanel() {
  const { draft, state, submit, onDraftChange, onLoadSample, reset } = useContractFrequency();
  const canReset = draft.length > 0 || state.status !== "idle";

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-3 sm:px-0">
      <CharacterPanel tone="detective" eyebrow={copy.eyebrow} title={copy.title} description={copy.idle} />
      <Card className="space-y-5">
        <SampleControls
          onLoadSample={onLoadSample}
          onReset={reset}
          canReset={canReset}
          loading={state.status === "loading"}
        />
        <ContractFrequencyForm
          value={draft}
          onChange={onDraftChange}
          onSubmit={submit}
          loading={state.status === "loading"}
        />
        <div aria-live="polite" aria-busy={state.status === "loading"}>
          {state.status === "idle" ? <ContractFrequencyEmptyState /> : null}
          {state.status === "loading" ? <p className="text-sm text-[#5d6b82]">{copy.loading}</p> : null}
          {state.status === "error" ? <ValidationNotice error={state.error} /> : null}
          {state.status === "success" ? <ContractFrequencyResult result={state.result} /> : null}
        </div>
      </Card>
    </div>
  );
}
