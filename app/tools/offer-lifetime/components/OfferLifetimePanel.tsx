"use client";

import { CharacterPanel } from "@/components/ui/CharacterPanel";
import { Card } from "@/components/ui/Card";
import { StatusMessage } from "@/components/ui/StatusMessage";
import { copy } from "@/app/tools/offer-lifetime/copy";
import { useOfferLifetime } from "@/app/tools/offer-lifetime/hooks/useOfferLifetime";
import { OfferLifetimeForm } from "@/app/tools/offer-lifetime/components/OfferLifetimeForm";
import { OfferLifetimeEmptyState } from "@/app/tools/offer-lifetime/components/OfferLifetimeEmptyState";
import { OfferLifetimeResult } from "@/app/tools/offer-lifetime/components/OfferLifetimeResult";
import { EmptyResult } from "@/app/tools/offer-lifetime/components/EmptyResult";
import { RowErrorList } from "@/app/tools/offer-lifetime/components/RowErrorList";

export function OfferLifetimePanel() {
  const { state, submit, reset } = useOfferLifetime();

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-1 sm:px-0">
      <CharacterPanel tone="trust" eyebrow="Assets & Trustlines" title={copy.title} description={copy.idle} />
      <Card className="space-y-5">
        <OfferLifetimeForm
          onSubmit={submit}
          onReset={reset}
          loading={state.status === "loading"}
          error={state.status === "error" ? state.error.message : undefined}
        />
        {state.status === "idle" ? <OfferLifetimeEmptyState /> : null}
        {state.status === "loading" ? (
          <p role="status" aria-live="polite" className="text-sm">
            {copy.loading}
          </p>
        ) : null}
        {state.status === "error" ? (
          <div className="space-y-3">
            <StatusMessage type="error" title="Cannot inspect this input" description={state.error.message} />
            <RowErrorList errors={state.error.fieldErrors ?? []} />
          </div>
        ) : null}
        {state.status === "empty" ? <EmptyResult result={state.result} /> : null}
        {state.status === "success" ? <OfferLifetimeResult key={state.result.groups.map((group) => group.key).join("|")} result={state.result} /> : null}
      </Card>
    </div>
  );
}
