import { rowHref } from "@/app/tools/issuer-journal/lib/row-links";
import type { ClassifiedFlow, CumulativeStep, JournalLink, MovementJournal } from "@/app/tools/issuer-journal/types";

function toLink(flow: ClassifiedFlow): JournalLink {
  return { index: flow.index, id: flow.id, href: rowHref(flow.index), amountStroops: flow.amountStroops };
}

/** Build gross issues, redemptions and cumulative net movement with links to input rows. */
export function buildMovementJournal(classified: ClassifiedFlow[]): MovementJournal {
  const ordered = [...classified].sort((left, right) => left.index - right.index);
  let grossIssues = 0n;
  let redemptions = 0n;
  let peerVolume = 0n;
  const issueLinks: JournalLink[] = [];
  const redemptionLinks: JournalLink[] = [];
  const peerLinks: JournalLink[] = [];
  const cumulative: CumulativeStep[] = [];

  for (const flow of ordered) {
    if (flow.kind === "issuer_to_holder") {
      grossIssues += flow.amountStroops;
      issueLinks.push(toLink(flow));
    } else if (flow.kind === "holder_to_issuer") {
      redemptions += flow.amountStroops;
      redemptionLinks.push(toLink(flow));
    } else {
      peerVolume += flow.amountStroops;
      peerLinks.push(toLink(flow));
    }
    cumulative.push({
      index: flow.index,
      id: flow.id,
      href: rowHref(flow.index),
      kind: flow.kind,
      amountStroops: flow.amountStroops,
      grossIssues,
      redemptions,
      netMovement: grossIssues - redemptions
    });
  }

  return {
    grossIssues,
    redemptions,
    netMovement: grossIssues - redemptions,
    peerVolume,
    issueLinks,
    redemptionLinks,
    peerLinks,
    cumulative
  };
}
