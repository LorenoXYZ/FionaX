import type { RedactionResult } from "../types";
export function FieldSelectionView({ result, selectedPaths }: { result: RedactionResult; selectedPaths: string[] }) {
  return <section aria-labelledby="selection-heading" className="rounded-lg border border-[#cfe0ea] p-4">
    <h2 id="selection-heading" className="font-bold">Field selection</h2>
    <p className="text-sm">{selectedPaths.length} additional path{selectedPaths.length === 1 ? "" : "s"} selected. Asset issuers and network identity are preserved.</p>
    {selectedPaths.length > 0 && <ul className="mt-2 list-inside list-disc text-sm">{selectedPaths.map((path) => <li key={path}><code className="break-all">{path}</code></li>)}</ul>}
    <p className="mt-2 text-sm">{result.count} fields will be replaced.</p>
  </section>;
}
