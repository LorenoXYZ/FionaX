import { CoverageDates } from "@/app/tools/signer-review/components/CoverageDates";
import { copy } from "@/app/tools/signer-review/copy";
import { formatFindingLabel, formatLastUse, formatWeight } from "@/app/tools/signer-review/lib/format";
import type { JoinedSigner } from "@/app/tools/signer-review/types";

export function FindingDetail({ finding }: { finding: JoinedSigner }) {
  return (
    <article
      tabIndex={0}
      aria-labelledby={`finding-${finding.signerRow}-title`}
      className="space-y-3 rounded-lg border border-[#cfe0ea] bg-white/80 p-4 outline-none focus:ring-2 focus:ring-[#8edcf4]"
    >
      <h3 id={`finding-${finding.signerRow}-title`} className="text-base font-black text-[#172033]">
        signers[{finding.signerRow}]
      </h3>
      <CoverageDates coverage={{ start: finding.coverageStart, end: finding.coverageEnd }} />
      <p className="break-all font-mono text-xs text-[#172033]">{formatFindingLabel(finding)}</p>
      <p className="text-sm text-[#4e5c73]">{formatWeight(finding.weight)}</p>
      <p className="text-sm text-[#4e5c73]">Last observed use: {formatLastUse(finding.lastObservedUse)}</p>
      <p className="text-sm text-[#4e5c73]">Evidence: {finding.evidence}</p>
      <p className="text-sm text-[#4e5c73]">{copy.noRemoval}</p>
      <ul className="list-disc space-y-1 pl-5 text-sm text-[#4e5c73]">
        {finding.matchingObservations.length === 0 ? (
          <li>No in-window source rows matched this exact identity.</li>
        ) : (
          finding.matchingObservations.map((observation) => (
            <li key={`obs-${observation.row}`}>
              observations[{observation.row}] at {observation.observedAt}
              {observation.sourceId ? ` · ${observation.sourceId}` : ""}
            </li>
          ))
        )}
      </ul>
    </article>
  );
}
