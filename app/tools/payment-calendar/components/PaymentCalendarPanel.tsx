"use client";

import { CharacterPanel } from "@/components/ui/CharacterPanel";
import { Card } from "@/components/ui/Card";
import { copy } from "../copy";
import { usePaymentCalendar } from "../hooks/usePaymentCalendar";
import { PaymentCalendarEmptyState } from "./PaymentCalendarEmptyState";
import { PaymentCalendarForm } from "./PaymentCalendarForm";
import { PaymentCalendarResult } from "./PaymentCalendarResult";
import { ValidationIssues } from "./ValidationIssues";

export function PaymentCalendarPanel() {
  const { state, setDraft, loadSample, reset, submit } = usePaymentCalendar();

  return (
    <div className="mx-auto min-w-0 max-w-3xl space-y-6 overflow-x-hidden px-3 sm:px-0">
      <CharacterPanel tone="moon" eyebrow="Payments" title={copy.title} description={copy.idle} />
      <Card className="min-w-0 space-y-5 overflow-x-hidden">
        <PaymentCalendarForm
          draft={state.draft}
          loading={state.status === "loading"}
          onDraftChange={setDraft}
          onSubmit={submit}
          onLoadSample={loadSample}
          onReset={reset}
        />
        <p className="text-sm text-[#68758a]">{copy.sampleHelp}</p>
        {state.status === "idle" ? <PaymentCalendarEmptyState /> : null}
        {state.status === "loading" ? <p role="status">{copy.loading}</p> : null}
        {state.status === "error" && state.error ? <ValidationIssues error={state.error} /> : null}
        {state.status === "success" && state.result ? <PaymentCalendarResult result={state.result} /> : null}
      </Card>
    </div>
  );
}
