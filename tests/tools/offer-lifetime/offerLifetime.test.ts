import { describe, expect, it } from "vitest";
import { runOfferLifetime } from "@/app/tools/offer-lifetime/lib/offerLifetime";
import { validateOfferLifetimeInput } from "@/app/tools/offer-lifetime/schema";
import { normalEffects } from "@/tests/tools/offer-lifetime/fixtures/normal.fixture";

describe("runOfferLifetime", () => {
  it("returns an empty result when only unrelated effects remain", () => {
    const validated = validateOfferLifetimeInput(
      JSON.stringify([{ account: normalEffects[0].account, type: "account_credited", amount: "1.0000000" }])
    );
    if (!validated.ok) throw new Error(validated.error.message);
    const result = runOfferLifetime(validated.input);
    expect(result.empty).toBe(true);
    expect(result.groups).toHaveLength(0);
    expect(result.exclusions).toHaveLength(1);
  });

  it("keeps the annotated sample complete enough to inspect", () => {
    const validated = validateOfferLifetimeInput(JSON.stringify(normalEffects));
    if (!validated.ok) throw new Error(validated.error.message);
    const result = runOfferLifetime(validated.input);
    expect(result.empty).toBe(false);
    expect(result.groups).toHaveLength(3);
    expect(result.incomplete).toBe(true);
  });
});
