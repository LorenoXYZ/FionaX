"use client";
import { CharacterPanel } from "@/components/ui/CharacterPanel";
import { Card } from "@/components/ui/Card";
import { copy } from "@/app/tools/refund-coverage/copy";
import { useRefundCoverage } from "@/app/tools/refund-coverage/hooks/useRefundCoverage";
import { RefundCoverageForm } from "@/app/tools/refund-coverage/components/RefundCoverageForm";
import { RefundCoverageEmptyState } from "@/app/tools/refund-coverage/components/RefundCoverageEmptyState";
import { RefundCoverageResult } from "@/app/tools/refund-coverage/components/RefundCoverageResult";
export function RefundCoveragePanel() {
  const { state, submit, reset } = useRefundCoverage();
  return <div className="mx-auto max-w-4xl space-y-6">
    <CharacterPanel tone="trust" eyebrow="Payments" title={copy.title} description={copy.intro} />
    <Card className="space-y-5">
      <RefundCoverageForm onSubmit={submit} onReset={reset} loading={state.status === "loading"} error={state.status === "error" ? state.error.message : undefined} />
      {state.status === "idle" && <RefundCoverageEmptyState />}
      {state.status === "loading" && <p role="status" aria-live="polite">{copy.loading}</p>}
      {state.status === "error" && <p role="alert">{copy.errors[state.error.code]}</p>}
      {state.status === "success" && <RefundCoverageResult result={state.result} />}
    </Card>
  </div>;
}
