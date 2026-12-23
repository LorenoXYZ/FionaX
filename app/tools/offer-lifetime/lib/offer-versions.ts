import type { IndexedOfferGroup, OfferLifecycle, OfferVersion, NormalizedOfferEvent } from "@/app/tools/offer-lifetime/types";
import { pricesEqual } from "@/app/tools/offer-lifetime/lib/prices";
import { classifyRemoval } from "@/app/tools/offer-lifetime/lib/removal";

function versionIncomplete(event: NormalizedOfferEvent, openingUnknown: boolean): boolean {
  if (event.kind === "trade") return !event.selling || !event.buying || event.soldAmount === undefined;
  if (event.kind === "offer_removed") return !event.selling || !event.buying;
  if (!event.selling || !event.buying) return true;
  if (event.amount === undefined) return true;
  if (!event.price && !event.priceDecimal) return true;
  return openingUnknown && event.kind !== "offer_created";
}

function describeVersion(event: NormalizedOfferEvent, previous: OfferVersion | undefined, openingUnknown: boolean): string[] {
  const notes: string[] = [];
  if (openingUnknown && !previous) {
    notes.push("Opening state is unknown because the first supplied event is not offer_created.");
  }
  if (event.kind === "offer_created") notes.push("Seller created this offer.");
  if (event.kind === "offer_updated") notes.push("Seller amended this offer.");
  if (event.kind === "offer_removed") notes.push("Seller retired this offer. Removal is not treated as a fill.");
  if (event.kind === "trade") notes.push("A trade effect referenced this offer. Trade size is evidence, not a complete fill verdict.");
  if (!event.selling || !event.buying) notes.push("Asset pair is incomplete for this version.");
  if (event.kind !== "trade" && event.kind !== "offer_removed" && event.amount === undefined) {
    notes.push("Amount is missing, so the size change cannot be proven.");
  }
  if (event.kind !== "trade" && event.kind !== "offer_removed" && !event.price && !event.priceDecimal) {
    notes.push("Price is missing, so the quote change cannot be proven.");
  }
  return notes;
}

export function buildOfferVersions(group: IndexedOfferGroup): OfferLifecycle {
  const versions: OfferVersion[] = [];
  const openingUnknown = group.events[0]?.kind !== "offer_created";
  let previousAmount: bigint | undefined;
  let previousPrice = undefined as OfferVersion["price"];
  let previousDecimal: string | undefined;
  let selling = group.events.find((event) => event.selling)?.selling;
  let buying = group.events.find((event) => event.buying)?.buying;

  group.events.forEach((event, index) => {
    const previous = versions[index - 1];
    const amountDelta = event.amount !== undefined && previousAmount !== undefined ? event.amount - previousAmount : undefined;
    const compared = pricesEqual(previousPrice, previousDecimal, event.price, event.priceDecimal);
    const priceChanged = compared === undefined ? undefined : !compared;
    const incomplete = versionIncomplete(event, openingUnknown && index === 0);
    versions.push({
      version: index + 1,
      eventIndex: event.index,
      row: event.row,
      kind: event.kind,
      sourceId: event.id,
      selling: event.selling ?? selling,
      buying: event.buying ?? buying,
      amount: event.amount,
      price: event.price,
      priceDecimal: event.priceDecimal,
      amountDelta,
      priceChanged,
      openingUnknown: openingUnknown && index === 0,
      incomplete,
      notes: describeVersion(event, previous, openingUnknown && index === 0)
    });
    if (event.amount !== undefined) previousAmount = event.amount;
    if (event.kind === "trade" && event.soldAmount !== undefined && previousAmount !== undefined) {
      previousAmount = previousAmount > event.soldAmount ? previousAmount - event.soldAmount : 0n;
    }
    if (event.price) previousPrice = event.price;
    if (event.priceDecimal) previousDecimal = event.priceDecimal;
    selling = event.selling ?? selling;
    buying = event.buying ?? buying;
  });

  const tradeCount = group.events.filter((event) => event.kind === "trade").length;
  const removal = classifyRemoval(
    group.events.map((event) => event.kind),
    tradeCount
  );
  const notes = [...(openingUnknown ? ["Unknown opening state: creation is missing from the supplied window."] : []), removal.note];
  if (!selling || !buying) notes.push("The asset pair could not be retained for every version.");

  return {
    key: group.key,
    seller: group.seller,
    offerId: group.offerId,
    selling,
    buying,
    openingUnknown,
    closed: group.events.some((event) => event.kind === "offer_removed"),
    removalCause: removal.cause,
    tradeCount,
    versions,
    incomplete: openingUnknown || versions.some((version) => version.incomplete) || !selling || !buying,
    notes
  };
}

export function buildLifecycles(groups: IndexedOfferGroup[]): OfferLifecycle[] {
  return groups.map((group) => buildOfferVersions(group));
}
