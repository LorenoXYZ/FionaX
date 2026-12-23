import type { NormalizedOfferEvent } from "@/app/tools/offer-lifetime/types";

const TOKEN_PATTERN = /^(\d+)-(\d+)$/;

function tokenParts(token: string): [bigint, bigint] | null {
  const match = TOKEN_PATTERN.exec(token);
  if (!match) return null;
  return [BigInt(match[1]), BigInt(match[2])];
}

export function orderOfferEvents(events: NormalizedOfferEvent[]): NormalizedOfferEvent[] {
  if (events.length === 0) return events;
  const parsed = events.map((event) => (event.pagingToken ? tokenParts(event.pagingToken) : null));
  if (parsed.some((item) => item === null)) return events;
  return [...events].sort((left, right) => {
    const a = tokenParts(left.pagingToken!)!;
    const b = tokenParts(right.pagingToken!)!;
    if (a[0] !== b[0]) return a[0] < b[0] ? -1 : 1;
    if (a[1] !== b[1]) return a[1] < b[1] ? -1 : 1;
    return left.row - right.row;
  });
}
