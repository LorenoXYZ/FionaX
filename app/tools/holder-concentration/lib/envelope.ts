import type { SnapshotEnvelope } from "@/app/tools/holder-concentration/types";

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function readNextLink(root: Record<string, unknown>): unknown {
  const links = asRecord(root._links);
  const next = links ? asRecord(links.next) : null;
  if (next && "href" in next) return next.href;
  return undefined;
}

export function extractEnvelope(value: unknown): { ok: true; envelope: SnapshotEnvelope } | { ok: false; message: string } {
  const root = asRecord(value);
  if (!root) {
    return { ok: false, message: "Expected a snapshot object or a Horizon page with identity fields." };
  }

  const embedded = asRecord(root._embedded);
  const pageRecords = embedded?.records;
  const hasPage = Array.isArray(pageRecords);
  const hasRecords = Array.isArray(root.records);

  if (!hasPage && !hasRecords) {
    return { ok: false, message: "Include a records array or _embedded.records." };
  }

  const records = (hasRecords ? root.records : pageRecords) as unknown[];
  return {
    ok: true,
    envelope: {
      source: hasRecords ? "snapshot" : "horizon_page",
      network: root.network,
      snapshotAt: root.snapshotAt ?? root.asOf,
      asset: root.asset,
      records,
      complete: root.complete,
      nextLink: readNextLink(root),
      pagingNext: asRecord(root.paging)?.next ?? root.next
    }
  };
}

export function detectIncompletePage(envelope: SnapshotEnvelope): { incomplete: boolean; reason?: string } {
  if (envelope.complete === false) {
    return { incomplete: true, reason: "complete is false, so this list is only a page of holders." };
  }
  if (typeof envelope.nextLink === "string" && envelope.nextLink.trim()) {
    return { incomplete: true, reason: "Horizon _links.next is present, so later pages were not observed." };
  }
  if (envelope.pagingNext !== undefined && envelope.pagingNext !== null && envelope.pagingNext !== false && envelope.pagingNext !== "") {
    return { incomplete: true, reason: "A paging.next cursor is present, so later pages were not observed." };
  }
  return { incomplete: false };
}
