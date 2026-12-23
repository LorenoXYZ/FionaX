"use client";

import { useState } from "react";
import { CharacterPanel } from "@/components/ui/CharacterPanel";
import { Card } from "@/components/ui/Card";
import { copy } from "@/app/tools/issuer-journal/copy";
import { useIssuerJournal } from "@/app/tools/issuer-journal/hooks/useIssuerJournal";
import { IssuerJournalForm } from "@/app/tools/issuer-journal/components/IssuerJournalForm";
import { IssuerJournalEmptyState } from "@/app/tools/issuer-journal/components/IssuerJournalEmptyState";
import { IssuerJournalResult } from "@/app/tools/issuer-journal/components/IssuerJournalResult";
import { ValidationErrors } from "@/app/tools/issuer-journal/components/ValidationErrors";
import { sampleJson } from "@/app/tools/issuer-journal/lib/sample-journal";

export function IssuerJournalPanel() {
  const { state, submit, reset } = useIssuerJournal();
  const [formKey, setFormKey] = useState(0);
  const [seed, setSeed] = useState("");

  function handleReset() {
    reset();
    setSeed("");
    setFormKey((value) => value + 1);
  }

  function handleLoadSample() {
    const json = sampleJson();
    reset();
    setSeed(json);
    setFormKey((value) => value + 1);
    void submit(json);
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-3 sm:px-0">
      <CharacterPanel tone="trust" eyebrow="Assets and trustlines" title={copy.title} description={copy.idle} />
      <Card className="space-y-5">
        <IssuerJournalForm
          key={formKey}
          initialJson={seed}
          onSubmit={submit}
          onLoadSample={handleLoadSample}
          onReset={handleReset}
          loading={state.status === "loading"}
          fieldErrors={state.status === "error" ? state.error.fields : undefined}
        />
        {state.status === "idle" ? <IssuerJournalEmptyState /> : null}
        {state.status === "loading" ? <p role="status" aria-live="polite" className="text-sm">{copy.loading}</p> : null}
        {state.status === "error" ? <ValidationErrors error={state.error} /> : null}
        {state.status === "success" ? <IssuerJournalResult result={state.result} /> : null}
      </Card>
    </div>
  );
}
