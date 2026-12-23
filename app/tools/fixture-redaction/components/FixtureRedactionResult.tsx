"use client";
import { Button } from "@/components/ui/Button";
import type { RedactionResult } from "../types";
import { copy } from "../copy";
import { FieldSelectionView } from "./FieldSelectionView";
import { MaskingMapView } from "./MaskingMapView";
export function FixtureRedactionResult({ result, paths, onLocate }: { result: RedactionResult; paths: string[]; onLocate: (path: string) => void }) {
  function download() {
    const url = URL.createObjectURL(new Blob([result.output + "\n"], { type: "application/json" }));
    const link = document.createElement("a"); link.href = url; link.download = "stellar-fixture-redacted.json";
    link.click(); window.setTimeout(() => URL.revokeObjectURL(url), 0);
  }
  return <section className="space-y-4" aria-live="polite" aria-label="Redaction preview">
    <FieldSelectionView result={result} selectedPaths={paths} />
    <MaskingMapView findings={result.findings} onLocate={onLocate} />
    <p className="rounded border border-amber-300 bg-amber-50 p-3 text-sm">{copy.warning}</p>
    <details className="rounded-lg border border-[#cfe0ea] p-4">
      <summary className="cursor-pointer font-bold focus-visible:outline-2 focus-visible:outline-offset-2">Transformed JSON</summary>
      <pre className="mt-3 max-h-80 overflow-auto whitespace-pre-wrap break-all text-xs">{result.output}</pre>
    </details>
    <Button type="button" onClick={download}>Download transformed JSON</Button>
  </section>;
}
