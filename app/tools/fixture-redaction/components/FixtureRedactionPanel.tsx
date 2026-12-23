"use client";
import { useRef, useState } from "react";
import { Card } from "@/components/ui/Card";
import { CharacterPanel } from "@/components/ui/CharacterPanel";
import { copy } from "../copy";
import { sampleInput, samplePaths } from "../lib/sample";
import { useFixtureRedaction } from "../hooks/useFixtureRedaction";
import { FixtureRedactionForm } from "./FixtureRedactionForm";
import { FixtureRedactionResult } from "./FixtureRedactionResult";
import { FixtureRedactionEmptyState } from "./FixtureRedactionEmptyState";
export function FixtureRedactionPanel() {
  const [raw, setRaw] = useState(""); const [paths, setPaths] = useState(""); const [fileError, setFileError] = useState("");
  const { state, submit, reset } = useFixtureRedaction();
  const inputRef = useRef<HTMLTextAreaElement>(null);
  function changeRaw(value: string) { setRaw(value); setFileError(""); reset(); }
  function changePaths(value: string) { setPaths(value); setFileError(""); reset(); }
  function locate(path: string) {
    const input = inputRef.current; if (!input) return;
    input.focus();
    const key = path.split("/").at(-1)?.replaceAll("~1", "/").replaceAll("~0", "~");
    const index = key ? raw.indexOf(JSON.stringify(key)) : -1;
    if (index >= 0) input.setSelectionRange(index, index + JSON.stringify(key).length);
  }
  return <div className="mx-auto max-w-3xl space-y-6">
    <CharacterPanel tone="star" eyebrow="Developer utility" title={copy.title} description={copy.intro} />
    <Card className="space-y-5">
      <FixtureRedactionForm raw={raw} paths={paths} onRaw={changeRaw} onPaths={changePaths} onSubmit={() => { setFileError(""); submit(raw, paths); }}
        onSample={() => { setRaw(sampleInput); setPaths(samplePaths); setFileError(""); reset(); }}
        onReset={() => { setRaw(""); setPaths(""); setFileError(""); reset(); }} onFileError={(message) => { reset(); setFileError(message); }} inputRef={inputRef} />
      {fileError && <p role="alert" className="rounded border border-red-400 p-3 text-sm">{fileError}</p>}
      {state.status === "idle" && <FixtureRedactionEmptyState />}
      {state.status === "error" && <p role="alert" className="rounded border border-red-400 p-3 text-sm"><strong>{state.error.code.replaceAll("_", " ")}: </strong>{state.error.field && <span>{state.error.field}: </span>}{state.error.message}</p>}
      {state.status === "success" && <FixtureRedactionResult result={state.result} paths={paths.split(/\r?\n/).map((path) => path.trim()).filter(Boolean)} onLocate={locate} />}
    </Card>
  </div>;
}
