import { describe, expect, it } from "vitest";
import { runIssuerJournal } from "@/app/tools/issuer-journal/lib/issuerJournal";
import { validateIssuerJournalInput } from "@/app/tools/issuer-journal/schema";
import { issuer, payment } from "@/tests/tools/issuer-journal/fixtures/normal.fixture";
import { incompleteEnvelope } from "@/tests/tools/issuer-journal/fixtures/incomplete.fixture";
import { otherIssuer } from "@/tests/tools/issuer-journal/fixtures/normal.fixture";

describe("runIssuerJournal", () => {
  it("returns an empty outcome when every row is excluded", () => {
    const validated = validateIssuerJournalInput(
      JSON.stringify({
        asset_code: "USD",
        asset_issuer: issuer,
        operations: [payment({ transaction_successful: false }), payment({ id: "9", asset_issuer: otherIssuer, from: otherIssuer })]
      })
    );
    expect(validated.ok).toBe(true);
    if (!validated.ok) return;
    const result = runIssuerJournal(validated.input);
    expect(result.outcome).toBe("empty");
    expect(result.journal.grossIssues).toBe(0n);
    expect(result.flows.excluded).toHaveLength(2);
  });

  it("returns incomplete evidence without treating net movement as supply", () => {
    const validated = validateIssuerJournalInput(JSON.stringify(incompleteEnvelope));
    expect(validated.ok).toBe(true);
    if (!validated.ok) return;
    const result = runIssuerJournal(validated.input);
    expect(result.outcome).toBe("incomplete");
    expect(result.journal.grossIssues).toBe(80_000_000n);
    expect(result.notes[0]).toMatch(/incomplete/i);
    expect(result.notes.join(" ")).toContain("not the asset's total supply");
  });
});
