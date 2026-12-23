"use client";

import { CharacterPanel } from "@/components/ui/CharacterPanel";
import { Card } from "@/components/ui/Card";
import { copy } from "../copy";
import { useEventSchemaDrift } from "../hooks/useEventSchemaDrift";
import { EventSchemaDriftEmptyState } from "./EventSchemaDriftEmptyState";
import { EventSchemaDriftForm } from "./EventSchemaDriftForm";
import { EventSchemaDriftResult } from "./EventSchemaDriftResult";
import { ValidationIssues } from "./ValidationIssues";

export function EventSchemaDriftPanel() {
  const { state, input, submit, loadSample, reset, setInput } = useEventSchemaDrift();
  const busy = state.status === "loading";

  return (
    <div className="mx-auto w-full min-w-0 max-w-5xl space-y-6 px-1">
      <CharacterPanel tone="detective" eyebrow={copy.eyebrow} title={copy.title} description={copy.idle} />
      <Card className="min-w-0 max-w-full space-y-5">
        <EventSchemaDriftForm
          value={input}
          onChange={setInput}
          onSubmit={submit}
          onLoadSample={loadSample}
          onReset={reset}
          busy={busy}
          canReset={state.status !== "idle"}
        />
        {state.status === "idle" ? <EventSchemaDriftEmptyState /> : null}
        {state.status === "loading" ? (
          <p role="status" className="text-sm text-[#68758a]">
            {copy.loading}
          </p>
        ) : null}
        {state.status === "error" ? <ValidationIssues error={state.error} /> : null}
        {state.status === "success" ? <EventSchemaDriftResult result={state.result} /> : null}
      </Card>
    </div>
  );
}
