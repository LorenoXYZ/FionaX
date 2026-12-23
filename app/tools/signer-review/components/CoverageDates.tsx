import { formatCoverage } from "@/app/tools/signer-review/lib/format";
import type { CoverageDates as Coverage } from "@/app/tools/signer-review/types";

export function CoverageDates({ coverage }: { coverage: Coverage }) {
  return (
    <p className="text-xs font-bold uppercase tracking-wide text-[#5d6b82]">
      {formatCoverage(coverage)}
    </p>
  );
}
