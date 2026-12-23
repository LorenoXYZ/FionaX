"use client";

import { CharacterPanel } from "@/components/ui/CharacterPanel";
import { Card } from "@/components/ui/Card";
import { copy } from "../copy";
import { useFundingLineage } from "../hooks/useFundingLineage";
import { FundingLineageEmptyState } from "./FundingLineageEmptyState";
import { FundingLineageForm } from "./FundingLineageForm";
import { FundingLineageResult } from "./FundingLineageResult";
import { ValidationErrors } from "./ValidationErrors";

export function FundingLineagePanel() {
  const { state, submit, reset } = useFundingLineage();

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 overflow-x-hidden px-1 sm:px-0">
      <CharacterPanel tone="detective" eyebrow={copy.eyebrow} title={copy.title} description={copy.idle} />
      <Card className="space-y-5">
        <FundingLineageForm
          onSubmit={submit}
          onReset={reset}
          loading={state.status === "loading"}
          invalid={state.status === "error"}
        />
        <div aria-live="polite">
          {state.status === "idle" ? <FundingLineageEmptyState /> : null}
          {state.status === "loading" ? <p role="status">{copy.loading}</p> : null}
          {state.status === "error" ? <ValidationErrors error={state.error} /> : null}
          {state.status === "empty" || state.status === "success" ? <FundingLineageResult result={state.result} /> : null}
        </div>
      </Card>
    </div>
  );
}
