import { copy } from "@/app/tools/fee-trends/copy";
import { annotatedSample } from "@/app/tools/fee-trends/lib/sample-catalog";

export function FeeTrendsEmptyState() {
  return (
    <div className="space-y-3 text-sm text-[#68758a]">
      <p>{copy.empty}</p>
      <p>{copy.unitsNote}</p>
      <p>{copy.variantsNote}</p>
      <p>{copy.limitsNote}</p>
      <p>{copy.offlineNote}</p>
      <p>{copy.keyboardHelp}</p>
      <details className="rounded-md border border-[#cfe0ea] bg-white/70 p-3">
        <summary className="cursor-pointer font-bold text-[#172033]">{copy.sampleTitle}</summary>
        <p className="mt-2">{annotatedSample.annotation}</p>
        <p className="mt-2">{copy.sampleAnnotation}</p>
        <p className="mt-2 font-mono text-xs text-[#172033]">{copy.sampleExpected}</p>
      </details>
    </div>
  );
}
