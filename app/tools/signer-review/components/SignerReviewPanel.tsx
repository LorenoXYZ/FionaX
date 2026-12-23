"use client";

import { useState } from "react";
import { CharacterPanel } from "@/components/ui/CharacterPanel";
import { Card } from "@/components/ui/Card";
import { EmptyResult } from "@/app/tools/signer-review/components/EmptyResult";
import { SignerReviewEmptyState } from "@/app/tools/signer-review/components/SignerReviewEmptyState";
import { SignerReviewForm } from "@/app/tools/signer-review/components/SignerReviewForm";
import { SignerReviewResult } from "@/app/tools/signer-review/components/SignerReviewResult";
import { ValidationErrors } from "@/app/tools/signer-review/components/ValidationErrors";
import { copy } from "@/app/tools/signer-review/copy";
import { useSignerReview } from "@/app/tools/signer-review/hooks/useSignerReview";
import { SAMPLE_JSON, SAMPLE_WINDOW } from "@/app/tools/signer-review/sample";
import type { WindowFields } from "@/app/tools/signer-review/types";

export function SignerReviewPanel() {
  const { state, load, replace, reset, inspect } = useSignerReview();
  const [document, setDocument] = useState("");
  const [window, setWindow] = useState<WindowFields>({ start: "", end: "" });

  function handleReset() {
    setDocument("");
    setWindow({ start: "", end: "" });
    reset();
  }

  function handleLoadSample() {
    setDocument(SAMPLE_JSON);
    setWindow({ ...SAMPLE_WINDOW });
    load(SAMPLE_JSON, SAMPLE_WINDOW);
  }

  function handleDocumentChange(value: string) {
    setDocument(value);
    replace(value);
  }

  function handleWindowChange(next: WindowFields) {
    setWindow(next);
    replace(document);
  }

  function handleInspect() {
    load(document, window);
    inspect();
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-3 sm:px-0">
      <CharacterPanel tone="detective" eyebrow="Accounts" title={copy.title} description={copy.idle} />
      <Card className="space-y-5">
        <SignerReviewForm
          document={document}
          window={window}
          loading={state.status === "loading"}
          error={state.status === "error" ? state.error.message : undefined}
          onDocumentChange={handleDocumentChange}
          onWindowChange={handleWindowChange}
          onSubmit={handleInspect}
          onReset={handleReset}
          onLoadSample={handleLoadSample}
        />
        {state.status === "idle" ? <SignerReviewEmptyState /> : null}
        {state.status === "loading" ? (
          <p role="status" aria-live="polite" className="text-sm">
            {copy.loading}
          </p>
        ) : null}
        {state.status === "error" ? <ValidationErrors error={state.error} /> : null}
        {state.status === "empty" ? <EmptyResult result={state.result} /> : null}
        {state.status === "success" || state.status === "incomplete" ? <SignerReviewResult result={state.result} /> : null}
      </Card>
    </div>
  );
}
