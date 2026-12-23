import { describe, expect, it } from "vitest";
import { validateSubmissionTimelineInput } from "@/app/tools/submission-timeline/schema";
import { MAX_CHARACTERS } from "@/app/tools/submission-timeline/lib/limits";
import { HASH_DUPLICATE, normalAttempts } from "@/tests/tools/submission-timeline/fixtures/normal.fixture";
import { mixedEnvelope, secretSeed } from "@/tests/tools/submission-timeline/fixtures/malformed.fixture";

describe("validateSubmissionTimelineInput", () => {
  it("accepts an array, an attempts object and attempt groups", () => {
    expect(validateSubmissionTimelineInput(JSON.stringify(normalAttempts))).toMatchObject({
      ok: true,
      input: { source: "array" }
    });
    expect(validateSubmissionTimelineInput(JSON.stringify({ attempts: normalAttempts }))).toMatchObject({
      ok: true,
      input: { source: "attempts_object" }
    });
    expect(
      validateSubmissionTimelineInput(
        JSON.stringify([{ network: "testnet", hash: HASH_DUPLICATE, attempts: [normalAttempts[0]] }])
      )
    ).toMatchObject({ ok: true, input: { source: "attempt_groups" } });
  });

  it("distinguishes empty, malformed and unsupported envelopes", () => {
    expect(validateSubmissionTimelineInput(" ")).toMatchObject({ ok: false, error: { code: "invalid_input" } });
    expect(validateSubmissionTimelineInput("[]")).toMatchObject({ ok: false, error: { code: "invalid_input" } });
    expect(validateSubmissionTimelineInput("[bad")).toMatchObject({ ok: false, error: { code: "malformed_data" } });
    expect(validateSubmissionTimelineInput("{}")).toMatchObject({ ok: false, error: { code: "unsupported_variant" } });
    expect(validateSubmissionTimelineInput(JSON.stringify(mixedEnvelope))).toMatchObject({
      ok: false,
      error: { code: "unsupported_variant" }
    });
  });

  it("rejects oversized input and secret keys before row parsing", () => {
    expect(validateSubmissionTimelineInput("x".repeat(MAX_CHARACTERS + 1))).toMatchObject({
      ok: false,
      error: { code: "too_large" }
    });
    expect(validateSubmissionTimelineInput(JSON.stringify(Array(201).fill(normalAttempts[0])))).toMatchObject({
      ok: false,
      error: { code: "too_large" }
    });
    expect(validateSubmissionTimelineInput(`"${secretSeed}"`)).toMatchObject({ ok: false, error: { code: "invalid_input" } });
  });
});
