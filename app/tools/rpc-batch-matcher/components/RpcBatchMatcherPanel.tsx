"use client";
import { CharacterPanel } from "@/components/ui/CharacterPanel";
import { Card } from "@/components/ui/Card";
import { copy } from "../copy";
import { useRpcBatchMatcher } from "../hooks/useRpcBatchMatcher";
import { RpcBatchMatcherForm } from "./RpcBatchMatcherForm";
import { RpcBatchMatcherResult } from "./RpcBatchMatcherResult";
import { RpcBatchMatcherEmptyState } from "./RpcBatchMatcherEmptyState";
export function RpcBatchMatcherPanel() {
  const { state, submit, reset } = useRpcBatchMatcher();
  return <div className="mx-auto max-w-3xl space-y-6">
    <CharacterPanel tone="trust" eyebrow={copy.eyebrow} title={copy.title} description={copy.intro} />
    <Card className="space-y-5">
      <RpcBatchMatcherForm onSubmit={submit} onChange={reset} />
      {state.status === "idle" && <RpcBatchMatcherEmptyState />}
      {state.status === "error" && <div role="alert" className="rounded-md border border-red-400 p-3"><strong>{copy.errors[state.error.code]}</strong><p>{state.error.message}</p></div>}
      {state.status === "success" && <RpcBatchMatcherResult result={state.result} />}
    </Card>
  </div>;
}
