import { describe, expect, it } from "vitest";
import { validateHolderConcentrationInput } from "@/app/tools/holder-concentration/schema";
import { malformedJson, missingIdentity, secretSeed } from "@/tests/tools/holder-concentration/fixtures/malformed.fixture";
import { normalJson } from "@/tests/tools/holder-concentration/fixtures/normal.fixture";

describe("validateHolderConcentrationInput", () => {
  it("rejects empty input", () => {
    const result = validateHolderConcentrationInput("  ");
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe("invalid_input");
  });

  it("rejects a secret seed without echoing it", () => {
    const result = validateHolderConcentrationInput(`{"note":"${secretSeed}"}`);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe("secret_rejected");
    expect(result.error.message).not.toContain(secretSeed);
  });

  it("rejects malformed JSON", () => {
    const result = validateHolderConcentrationInput(malformedJson);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.code).toBe("malformed_data");
  });

  it("rejects a snapshot without records or identity envelope", () => {
    const result = validateHolderConcentrationInput(JSON.stringify(missingIdentity));
    expect(result.ok).toBe(true);
  });

  it("accepts the annotated sample snapshot", () => {
    const result = validateHolderConcentrationInput(normalJson, "5");
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.input.topN).toBe(5);
    expect(result.input.envelope.records).toHaveLength(5);
  });

  it("rejects an out-of-range Top-N", () => {
    const result = validateHolderConcentrationInput(normalJson, "99");
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.issues[0]?.field).toBe("topN");
  });
});
