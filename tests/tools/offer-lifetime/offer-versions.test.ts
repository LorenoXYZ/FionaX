import { describe, expect, it } from "vitest";
import { runOfferLifetime } from "@/app/tools/offer-lifetime/lib/offerLifetime";
import { validateOfferLifetimeInput } from "@/app/tools/offer-lifetime/schema";
import { normalEffects, sellerA, sellerB, sellerC } from "@/tests/tools/offer-lifetime/fixtures/normal.fixture";
import { missingCreationEvent, missingPriceEvent } from "@/tests/tools/offer-lifetime/fixtures/incomplete.fixture";

function inspect(records: unknown[]) {
  const validated = validateOfferLifetimeInput(JSON.stringify(records));
  if (!validated.ok) throw new Error(validated.error.message);
  return runOfferLifetime(validated.input);
}

describe("offer lifetime versions", () => {
  it("builds exact timelines for two sellers, a missing creation and explicit removals", () => {
    const result = inspect(normalEffects);
    expect(result.groups).toHaveLength(3);

    const offerA = result.groups.find((group) => group.seller === sellerA && group.offerId === "101")!;
    expect(offerA.openingUnknown).toBe(false);
    expect(offerA.closed).toBe(true);
    expect(offerA.removalCause).toBe("removed_cause_unproven");
    expect(offerA.tradeCount).toBe(1);
    expect(offerA.versions.map((version) => version.kind)).toEqual(["offer_created", "offer_updated", "trade", "offer_removed"]);
    expect(offerA.versions[1]?.amount).toBe(80_000_000n);
    expect(offerA.versions[1]?.amountDelta).toBe(-20_000_000n);
    expect(offerA.versions[1]?.priceChanged).toBe(true);
    expect(offerA.versions[3]?.notes.join(" ")).toMatch(/not treated as a fill/);
    expect(offerA.notes.join(" ")).toMatch(/not proof that the offer was filled/);

    const offerB = result.groups.find((group) => group.seller === sellerB && group.offerId === "202")!;
    expect(offerB.openingUnknown).toBe(false);
    expect(offerB.closed).toBe(true);
    expect(offerB.tradeCount).toBe(0);
    expect(offerB.removalCause).toBe("removed_cause_unproven");
    expect(offerB.notes.join(" ")).toMatch(/cause stays unknown/);

    const offerC = result.groups.find((group) => group.seller === sellerC && group.offerId === "303")!;
    expect(offerC.openingUnknown).toBe(true);
    expect(offerC.versions[0]?.openingUnknown).toBe(true);
    expect(offerC.closed).toBe(false);
    expect(offerC.incomplete).toBe(true);
  });

  it("marks missing creation and missing price as incomplete evidence", () => {
    const missingOpen = inspect([missingCreationEvent]);
    expect(missingOpen.incomplete).toBe(true);
    expect(missingOpen.groups[0]?.openingUnknown).toBe(true);

    const missingPrice = inspect([missingPriceEvent]);
    expect(missingPrice.groups[0]?.versions[0]?.incomplete).toBe(true);
    expect(missingPrice.groups[0]?.versions[0]?.notes.join(" ")).toMatch(/Price is missing/);
  });
});
