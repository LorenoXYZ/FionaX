import { describe, expect, it } from "vitest";
import { runHolderConcentration } from "@/app/tools/holder-concentration/lib/holderConcentration";
import { validateHolderConcentrationInput } from "@/app/tools/holder-concentration/schema";
import { badRowSnapshot } from "@/tests/tools/holder-concentration/fixtures/malformed.fixture";
import { incompleteFlagSnapshot } from "@/tests/tools/holder-concentration/fixtures/incomplete.fixture";
import { zeroSupplySnapshot } from "@/tests/tools/holder-concentration/fixtures/boundary.fixture";
import { normalJson } from "@/tests/tools/holder-concentration/fixtures/normal.fixture";

describe("runHolderConcentration", () => {
  it("returns ranking and shares for the sample", () => {
    const validated = validateHolderConcentrationInput(normalJson);
    expect(validated.ok).toBe(true);
    if (!validated.ok) return;
    const ran = runHolderConcentration(validated.input);
    expect(ran.ok).toBe(true);
    if (!ran.ok) return;
    expect(ran.result.empty).toBe(false);
    expect(ran.result.ranking.exclusions).toHaveLength(1);
    expect(ran.result.curve.observedTotalStroops).toBe(1_000_000_000n);
  });

  it("reports row and field references for a numeric balance", () => {
    const validated = validateHolderConcentrationInput(JSON.stringify(badRowSnapshot));
    expect(validated.ok).toBe(true);
    if (!validated.ok) return;
    const ran = runHolderConcentration(validated.input);
    expect(ran.ok).toBe(false);
    if (ran.ok) return;
    expect(ran.error.code).toBe("row_invalid");
    expect(ran.error.issues[0]?.field).toBe("records[1].balance");
  });

  it("distinguishes zero supply from invalid input", () => {
    const validated = validateHolderConcentrationInput(JSON.stringify(zeroSupplySnapshot));
    expect(validated.ok).toBe(true);
    if (!validated.ok) return;
    const ran = runHolderConcentration(validated.input);
    expect(ran.ok).toBe(true);
    if (!ran.ok) return;
    expect(ran.result.curve.zeroSupply).toBe(true);
    expect(ran.result.empty).toBe(false);
  });

  it("keeps incomplete-page evidence distinct from a parse failure", () => {
    const validated = validateHolderConcentrationInput(JSON.stringify(incompleteFlagSnapshot));
    expect(validated.ok).toBe(true);
    if (!validated.ok) return;
    const ran = runHolderConcentration(validated.input);
    expect(ran.ok).toBe(true);
    if (!ran.ok) return;
    expect(ran.result.ranking.incomplete).toBe(true);
  });
});
