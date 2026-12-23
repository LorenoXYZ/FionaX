"use client";
import { CharacterPanel } from "@/components/ui/CharacterPanel";
import { Card } from "@/components/ui/Card";
import { copy } from "../copy";
import { useIngestionLag } from "../hooks/useIngestionLag";
import { IngestionLagForm } from "./IngestionLagForm";
import { IngestionLagResult } from "./IngestionLagResult";
import { IngestionLagEmptyState } from "./IngestionLagEmptyState";
export function IngestionLagPanel() {
  const { state, edit, reset, loadSample, loadFile, submit } = useIngestionLag();
  return <main className="mx-auto max-w-4xl space-y-6">
    <CharacterPanel tone="star" eyebrow="Network & Infrastructure" title={copy.title} description={copy.idle} />
    <Card className="space-y-5">
      <IngestionLagForm raw={state.raw} onEdit={edit} onFile={loadFile} onSample={loadSample} onReset={reset} onSubmit={submit} loading={state.status === "loading"} error={state.error?.message} />
      {state.status === "idle" && <IngestionLagEmptyState />}
      {state.status === "loading" && <p role="status" aria-live="polite">{copy.loading}</p>}
      {state.status === "success" && state.result && <IngestionLagResult result={state.result} />}
    </Card>
  </main>;
}
