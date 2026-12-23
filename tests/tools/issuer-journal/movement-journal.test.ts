import { describe, expect, it } from "vitest";
import { classifyIssuerFlows } from "@/app/tools/issuer-journal/lib/issuer-flows";
import { buildMovementJournal } from "@/app/tools/issuer-journal/lib/movement-journal";
import { formatAmount } from "@/app/tools/issuer-journal/lib/format";
import { runIssuerJournal } from "@/app/tools/issuer-journal/lib/issuerJournal";
import { validateIssuerJournalInput } from "@/app/tools/issuer-journal/schema";
import { expectedSample, holderA, holderB, issuer, normalJson, payment, selectedAsset } from "@/tests/tools/issuer-journal/fixtures/normal.fixture";

describe("movement journal", () => {
  it("matches the annotated sample totals and row links", () => {
    const validated = validateIssuerJournalInput(normalJson);
    expect(validated.ok).toBe(true);
    if (!validated.ok) return;
    const result = runIssuerJournal(validated.input);
    expect(formatAmount(result.journal.grossIssues)).toBe(expectedSample.grossIssues);
    expect(formatAmount(result.journal.redemptions)).toBe(expectedSample.redemptions);
    expect(formatAmount(result.journal.netMovement)).toBe(expectedSample.netMovement);
    expect(formatAmount(result.journal.peerVolume)).toBe(expectedSample.peerVolume);
    expect(result.flows.classified).toHaveLength(expectedSample.classified);
    expect(result.flows.excluded).toHaveLength(expectedSample.excluded);
    expect(result.journal.issueLinks[0]?.href).toBe("#issuer-journal-row-0");
    expect(result.journal.redemptionLinks[0]?.href).toBe("#issuer-journal-row-2");
    expect(result.journal.cumulative.at(-1)?.netMovement).toBe(900_000_000n);
    expect(result.notes.join(" ")).toContain("not the asset's total supply");
  });

  it("does not change net movement for peer transfers, failed payments or mixed issuers", () => {
    const flows = classifyIssuerFlows(
      [
        payment({ id: "1", from: issuer, to: holderA, amount: "50.0000000" }),
        payment({ id: "2", from: holderA, to: holderB, amount: "20.0000000" }),
        payment({ id: "3", transaction_successful: false, amount: "9.0000000" }),
        payment({ id: "4", from: holderB, to: issuer, amount: "5.0000000" })
      ],
      selectedAsset
    );
    const journal = buildMovementJournal(flows.classified);
    expect(formatAmount(journal.grossIssues)).toBe("50.0000000");
    expect(formatAmount(journal.redemptions)).toBe("5.0000000");
    expect(formatAmount(journal.netMovement)).toBe("45.0000000");
    expect(formatAmount(journal.peerVolume)).toBe("20.0000000");
    expect(journal.cumulative.map((step) => formatAmount(step.netMovement))).toEqual(["50.0000000", "50.0000000", "45.0000000"]);
  });
});
