import { formatAccount } from "../lib/format";
import type { RecreationFinding } from "../types";

export function RecreationNotice({ findings }: { findings: RecreationFinding[] }) {
  if (findings.length === 0) return null;
  return (
    <section className="space-y-2 rounded-md border border-[#ffc3a8]/80 bg-[#fff2e9] p-4" aria-labelledby="recreation-heading">
      <h3 id="recreation-heading" className="text-sm font-extrabold text-[#9a513f]">
        Address recreations
      </h3>
      <p className="text-sm text-[#4e5c73]">
        A later create_account for the same address is a new incarnation after the previous account disappeared. It does not prove the same owner.
      </p>
      <ul className="space-y-2 text-sm text-[#172033]">
        {findings.map((finding) => (
          <li key={finding.account}>
            {formatAccount(finding.account)} has {finding.incarnations.length} successful creations
            {" "}
            (rows {finding.incarnations.map((item) => item.row).join(", ")}).
          </li>
        ))}
      </ul>
    </section>
  );
}
