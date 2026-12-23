"use client";

import { useState } from "react";
import { CharacterPanel } from "@/components/ui/CharacterPanel";
import { Card } from "@/components/ui/Card";
import { StatusMessage } from "@/components/ui/StatusMessage";
import { copy } from "@/app/tools/holder-concentration/copy";
import { FieldIssueList } from "@/app/tools/holder-concentration/components/FieldIssueList";
import { HolderConcentrationEmptyState } from "@/app/tools/holder-concentration/components/HolderConcentrationEmptyState";
import { HolderConcentrationForm } from "@/app/tools/holder-concentration/components/HolderConcentrationForm";
import { HolderConcentrationResult } from "@/app/tools/holder-concentration/components/HolderConcentrationResult";
import { useHolderConcentration } from "@/app/tools/holder-concentration/hooks/useHolderConcentration";
import { SAMPLE_JSON } from "@/app/tools/holder-concentration/lib/sample";

export function HolderConcentrationPanel() {
  const { session, state, setDraft, setTopN, submit, reset, loadSample } = useHolderConcentration();
  const [fileError, setFileError] = useState<string | undefined>();

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-3 sm:px-0">
      <CharacterPanel tone="trust" eyebrow={copy.eyebrow} title={copy.title} description={copy.idle} />
      <Card className="space-y-5">
        <HolderConcentrationForm
          value={session.draft}
          topN={session.topN}
          loading={state.status === "loading"}
          error={fileError ?? (state.status === "error" ? state.error.message : undefined)}
          onValueChange={(value) => {
            setFileError(undefined);
            setDraft(value);
          }}
          onTopNChange={setTopN}
          onSubmit={() => {
            setFileError(undefined);
            void submit();
          }}
          onReset={() => {
            setFileError(undefined);
            reset();
          }}
          onLoadSample={() => {
            setFileError(undefined);
            loadSample();
            void submit(SAMPLE_JSON, session.topN);
          }}
          onFileError={setFileError}
        />
        {state.status === "idle" ? <HolderConcentrationEmptyState /> : null}
        {state.status === "loading" ? (
          <p role="status" aria-live="polite" className="text-sm">
            {copy.loading}
          </p>
        ) : null}
        {state.status === "error" ? (
          <div className="space-y-3">
            <StatusMessage type="error" title="Cannot measure this snapshot" description={state.error.message} />
            <FieldIssueList issues={state.error.issues} />
          </div>
        ) : null}
        {state.status === "success" ? <HolderConcentrationResult result={state.result} /> : null}
      </Card>
    </div>
  );
}
