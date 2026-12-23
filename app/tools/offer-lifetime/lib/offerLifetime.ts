import type { OfferLifetimeInput, OfferLifetimeResult } from "@/app/tools/offer-lifetime/types";
import { indexOfferEvents } from "@/app/tools/offer-lifetime/lib/offer-events";
import { buildLifecycles } from "@/app/tools/offer-lifetime/lib/offer-versions";

export function runOfferLifetime(input: OfferLifetimeInput): OfferLifetimeResult {
  const indexed = indexOfferEvents(input.rows);
  const groups = buildLifecycles(indexed.groups);
  const empty = groups.length === 0;
  const incomplete = groups.some((group) => group.incomplete) || indexed.rowErrors.length > 0;
  const network = input.network ?? indexed.events.find((event) => event.network)?.network;
  return {
    source: input.source,
    network,
    events: indexed.events,
    exclusions: indexed.exclusions,
    groups,
    rowErrors: indexed.rowErrors,
    empty,
    incomplete
  };
}
