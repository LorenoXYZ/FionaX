"use client";

import { CharacterPanel } from "@/components/ui/CharacterPanel";
import { Card } from "@/components/ui/Card";
import { copy } from "../copy";
import { useDataHistory } from "../hooks/useDataHistory";
import { DataHistoryEmptyState } from "./DataHistoryEmptyState";
import { DataHistoryForm } from "./DataHistoryForm";
import { DataHistoryResult } from "./DataHistoryResult";
import { ValidationErrorList } from "./ValidationErrorList";

export function DataHistoryPanel() {
  const { state, submit, reset } = useDataHistory();

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-3 sm:px-0">
      <CharacterPanel tone="detective" eyebrow="Accounts" title={copy.title} description={copy.idle} />
      <Card className="space-y-5">
        <DataHistoryForm onSubmit={submit} onReset={reset} loading={state.status === "loading"} invalid={state.status === "error"} />
        {state.status === "idle" ? <DataHistoryEmptyState /> : null}
        {state.status === "loading" ? (
          <p role="status" aria-live="polite" className="text-sm">
            {copy.loading}
          </p>
        ) : null}
        {state.status === "error" ? <ValidationErrorList errors={state.errors} /> : null}
        {state.status === "success" ? <DataHistoryResult result={state.result} /> : null}
      </Card>
    </div>
  );
}
