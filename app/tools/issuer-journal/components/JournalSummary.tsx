import type { MovementJournal } from "@/app/tools/issuer-journal/types";
import { formatAmount } from "@/app/tools/issuer-journal/lib/format";
import { copy } from "@/app/tools/issuer-journal/copy";
import { rowLabel } from "@/app/tools/issuer-journal/lib/row-links";

function LinkList({ title, links }: { title: string; links: MovementJournal["issueLinks"] }) {
  if (links.length === 0) return <p className="text-sm text-[#68758a]">{title}: none in this set.</p>;
  return (
    <div>
      <p className="text-sm font-bold">{title}</p>
      <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">
        {links.map((link) => (
          <li key={`${title}-${link.index}`}>
            <a className="underline" href={link.href}>
              {rowLabel(link.index)} · {link.id} · {formatAmount(link.amountStroops)}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function JournalSummary({ journal }: { journal: MovementJournal }) {
  return (
    <section aria-labelledby="issuer-journal-summary-heading" className="space-y-4">
      <h3 id="issuer-journal-summary-heading" className="text-lg font-black">Movement summary</h3>
      <dl className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-md border border-[#cfe0ea] p-3">
          <dt className="text-xs font-bold uppercase text-[#68758a]">Gross issues</dt>
          <dd className="mt-1 font-mono text-sm">{formatAmount(journal.grossIssues)}</dd>
        </div>
        <div className="rounded-md border border-[#cfe0ea] p-3">
          <dt className="text-xs font-bold uppercase text-[#68758a]">Redemptions</dt>
          <dd className="mt-1 font-mono text-sm">{formatAmount(journal.redemptions)}</dd>
        </div>
        <div className="rounded-md border border-[#cfe0ea] p-3">
          <dt className="text-xs font-bold uppercase text-[#68758a]">Cumulative net movement</dt>
          <dd className="mt-1 font-mono text-sm">{formatAmount(journal.netMovement)}</dd>
        </div>
      </dl>
      <p className="text-sm text-[#68758a]">{copy.supplyCaveat}</p>
      <LinkList title="Issue rows" links={journal.issueLinks} />
      <LinkList title="Redemption rows" links={journal.redemptionLinks} />
      <LinkList title="Peer transfer rows" links={journal.peerLinks} />
    </section>
  );
}
