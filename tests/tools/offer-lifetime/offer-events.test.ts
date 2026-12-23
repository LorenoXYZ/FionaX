import { describe, expect, it } from "vitest";
import { indexOfferEvents, parseOfferId } from "@/app/tools/offer-lifetime/lib/offer-events";
import { validateOfferLifetimeInput } from "@/app/tools/offer-lifetime/schema";
import { normalEffects, sellerA, sellerB, sellerC } from "@/tests/tools/offer-lifetime/fixtures/normal.fixture";
import { maxOfferEvent, unorderedTokens } from "@/tests/tools/offer-lifetime/fixtures/boundary.fixture";
import { malformedAmountEvent } from "@/tests/tools/offer-lifetime/fixtures/malformed.fixture";
import { missingCreationEvent } from "@/tests/tools/offer-lifetime/fixtures/incomplete.fixture";

function rowsOf(records: unknown[]) {
  const validated = validateOfferLifetimeInput(JSON.stringify(records));
  if (!validated.ok) throw new Error(validated.error.message);
  return validated.input.rows;
}

describe("indexOfferEvents", () => {
  it("groups by seller and offer ID and retains the asset pair on later versions", () => {
    const indexed = indexOfferEvents(rowsOf(normalEffects));
    expect(indexed.groups).toHaveLength(3);
    const sellerAOffer = indexed.groups.find((group) => group.seller === sellerA && group.offerId === "101");
    const sellerBOffer = indexed.groups.find((group) => group.seller === sellerB && group.offerId === "202");
    expect(sellerAOffer?.events.map((event) => event.kind)).toEqual(["offer_created", "offer_updated", "trade", "offer_removed"]);
    expect(sellerBOffer?.events[1]?.selling?.key).toBe(sellerBOffer?.events[0]?.selling?.key);
    expect(sellerAOffer?.events[3]?.buying?.code).toBe("USD");
    expect(indexed.exclusions).toEqual([
      expect.objectContaining({ type: "account_credited", reason: expect.stringContaining("not an offer lifetime event") })
    ]);
  });

  it("keeps two sellers separate even when inspecting the same batch", () => {
    const indexed = indexOfferEvents(rowsOf(normalEffects));
    expect(new Set(indexed.groups.map((group) => group.seller))).toEqual(new Set([sellerA, sellerB, sellerC]));
  });

  it("orders events by paging token and accepts the signed 64-bit offer ID boundary", () => {
    expect(parseOfferId(maxOfferEvent.offer_id)).toBe("9223372036854775807");
    const indexed = indexOfferEvents(rowsOf(unorderedTokens));
    expect(indexed.events.map((event) => event.pagingToken)).toEqual(["20-1", "20-2"]);
    expect(indexed.groups[0]?.events[0]?.amount).toBe(10_000_000n);
  });

  it("records row and field references for malformed offer rows", () => {
    const indexed = indexOfferEvents(rowsOf([malformedAmountEvent]));
    expect(indexed.groups).toHaveLength(0);
    expect(indexed.rowErrors[0]).toMatchObject({ row: 1, field: "selling" });
  });

  it("indexes a missing creation event under the observed seller and offer ID", () => {
    const indexed = indexOfferEvents(rowsOf([missingCreationEvent]));
    expect(indexed.groups[0]).toMatchObject({ seller: sellerC, offerId: "303" });
    expect(indexed.groups[0]?.events[0]?.kind).toBe("offer_updated");
  });
});
