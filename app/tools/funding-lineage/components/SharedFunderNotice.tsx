import { copy } from "../copy";
import { formatAccount } from "../lib/format";
import type { SharedFunderFinding } from "../types";

export function SharedFunderNotice({ findings }: { findings: SharedFunderFinding[] }) {
  if (findings.length === 0) return null;
  return (
    <section className="space-y-2 rounded-md border border-[#82cbe3]/70 bg-[#e0f6ff] p-4" aria-labelledby="shared-funder-heading">
      <h3 id="shared-funder-heading" className="text-sm font-extrabold text-[#146783]">
        Shared funding sources
      </h3>
      <p className="text-sm text-[#4e5c73]">{copy.ownerCaveat}</p>
      <ul className="space-y-2 text-sm text-[#172033]">
        {findings.map((finding) => (
          <li key={finding.funder}>
            {formatAccount(finding.funder)} funded {finding.accounts.map(formatAccount).join(", ")} (rows {finding.rows.join(", ")}).
          </li>
        ))}
      </ul>
    </section>
  );
}
