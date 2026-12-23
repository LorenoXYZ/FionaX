"use client";

import { CoverageDates } from "@/app/tools/signer-review/components/CoverageDates";
import { FindingDetail } from "@/app/tools/signer-review/components/FindingDetail";
import { formatLastUse, shortenKey } from "@/app/tools/signer-review/lib/format";
import type { ActivityGroup, JoinedSigner } from "@/app/tools/signer-review/types";

interface Props {
  groups: ActivityGroup[];
  selectedRow: number | null;
  onSelect: (row: number) => void;
}

export function ActivityWindowsView({ groups, selectedRow, onSelect }: Props) {
  const selected: JoinedSigner | undefined = groups.flatMap((group) => group.findings).find((finding) => finding.signerRow === selectedRow);

  return (
    <section aria-labelledby="activity-windows-heading" className="space-y-4">
      <h2 id="activity-windows-heading" className="text-lg font-black text-[#172033]">
        Keys grouped by last observed use
      </h2>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-4">
          {groups.map((group) => (
            <div key={group.lastObservedDate} className="space-y-2 rounded-lg border border-[#e4eef5] p-3">
              <h3 className="text-sm font-extrabold text-[#172033]">
                {group.lastObservedDate === "unobserved" ? "Unobserved in selected window" : `Last used ${group.lastObservedDate}`}
              </h3>
              <CoverageDates coverage={{ start: group.coverageStart, end: group.coverageEnd }} />
              <ul className="space-y-2">
                {group.findings.map((finding) => (
                  <li key={finding.identity}>
                    <button
                      type="button"
                      className="w-full rounded-md border border-[#cfe0ea] bg-white px-3 py-2 text-left text-sm focus:outline-none focus:ring-2 focus:ring-[#8edcf4]"
                      aria-pressed={selectedRow === finding.signerRow}
                      onClick={() => onSelect(finding.signerRow)}
                    >
                      <span className="block font-mono text-xs">{shortenKey(finding.key)}</span>
                      <span className="block text-xs text-[#5d6b82]">
                        {shortenKey(finding.account)} · {formatLastUse(finding.lastObservedUse)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div>
          {selected ? (
            <FindingDetail finding={selected} />
          ) : (
            <p className="text-sm text-[#68758a]">Select a grouped key to inspect the source rows.</p>
          )}
        </div>
      </div>
    </section>
  );
}
