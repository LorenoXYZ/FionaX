import { describe, expect, it } from "vitest";
import { validateOfferLifetimeInput } from "@/app/tools/offer-lifetime/schema";
import { MAX_CHARACTERS } from "@/app/tools/offer-lifetime/lib/limits";
import { normalEffects } from "@/tests/tools/offer-lifetime/fixtures/normal.fixture";
import { mixedEnvelope, secretSeed } from "@/tests/tools/offer-lifetime/fixtures/malformed.fixture";

describe("validateOfferLifetimeInput", () => {
  it("accepts an array, a Horizon page and effect groups", () => {
    expect(validateOfferLifetimeInput(JSON.stringify(normalEffects))).toMatchObject({ ok: true, input: { source: "array" } });
    expect(validateOfferLifetimeInput(JSON.stringify({ _embedded: { records: normalEffects } }))).toMatchObject({
      ok: true,
      input: { source: "horizon_page" }
    });
    expect(
      validateOfferLifetimeInput(JSON.stringify([{ seller: normalEffects[0].account, offer_id: "101", effects: [normalEffects[0]] }]))
    ).toMatchObject({ ok: true, input: { source: "effect_groups" } });
  });

  it("distinguishes empty, malformed and unsupported envelopes", () => {
    expect(validateOfferLifetimeInput(" ")).toMatchObject({ ok: false, error: { code: "invalid_input" } });
    expect(validateOfferLifetimeInput("[]")).toMatchObject({ ok: false, error: { code: "invalid_input" } });
    expect(validateOfferLifetimeInput("[bad")).toMatchObject({ ok: false, error: { code: "malformed_data" } });
    expect(validateOfferLifetimeInput("{}")).toMatchObject({ ok: false, error: { code: "unsupported_variant" } });
    expect(validateOfferLifetimeInput(JSON.stringify(mixedEnvelope))).toMatchObject({ ok: false, error: { code: "unsupported_variant" } });
  });

  it("rejects oversized input and secret keys before row parsing", () => {
    expect(validateOfferLifetimeInput("x".repeat(MAX_CHARACTERS + 1))).toMatchObject({ ok: false, error: { code: "too_large" } });
    expect(validateOfferLifetimeInput(JSON.stringify(Array(201).fill(normalEffects[0])))).toMatchObject({
      ok: false,
      error: { code: "too_large" }
    });
    expect(validateOfferLifetimeInput(`"${secretSeed}"`)).toMatchObject({ ok: false, error: { code: "invalid_input" } });
  });
});
