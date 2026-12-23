import { describe, expect, it } from "vitest";
import { runEventSchemaDrift } from "@/app/tools/event-schema-drift/lib/eventSchemaDrift";
import { SAMPLE_EXPECTED } from "@/app/tools/event-schema-drift/lib/sample";
import { nestedReorderDocument, normalJson } from "./fixtures/normal.fixture";
import { emptyComparisonWindow } from "./fixtures/incomplete.fixture";

describe("variant diff", () => {
  it("matches the annotated sample expected output", () => {
    const result = runEventSchemaDrift(normalJson());
    expect(result.outcome).toBe(SAMPLE_EXPECTED.outcome);
    const transfer = result.families.find((family) => family.family === "transfer");
    const mint = result.families.find((family) => family.family === "mint");
    expect(transfer?.status).toBe("stable");
    expect(transfer?.unchanged).toEqual([SAMPLE_EXPECTED.transferSignature]);
    expect(transfer?.variants[0]?.refs.some((ref) => ref.ledger === SAMPLE_EXPECTED.transferLedger)).toBe(true);
    expect(mint?.status).toBe("drift");
    expect(mint?.removed).toEqual([SAMPLE_EXPECTED.mintBaseline]);
    expect(mint?.added).toEqual([SAMPLE_EXPECTED.mintComparison]);
    expect(mint?.variants.some((variant) => variant.refs.some((ref) => ref.ledger === SAMPLE_EXPECTED.mintChangedLedger))).toBe(
      true
    );
  });

  it("treats reordered nested map entries as the same shape", () => {
    const result = runEventSchemaDrift(JSON.stringify(nestedReorderDocument));
    expect(result.outcome).toBe("stable");
    expect(result.families).toHaveLength(1);
    expect(result.families[0]?.added).toEqual([]);
    expect(result.families[0]?.removed).toEqual([]);
  });

  it("reports drift when a vector element type changes", () => {
    const result = runEventSchemaDrift(normalJson());
    const mint = result.families.find((family) => family.family === "mint");
    expect(mint?.added[0]).toContain("i128");
    expect(mint?.removed[0]).toContain("u32");
  });

  it("marks an empty comparison window as incomplete evidence", () => {
    const result = runEventSchemaDrift(JSON.stringify(emptyComparisonWindow));
    expect(result.outcome).toBe("incomplete");
    expect(result.summary.comparisonEvents).toBe(0);
    expect(result.families[0]?.status).toBe("incomplete");
    expect(result.families[0]?.variants[0]?.refs[0]?.ledger).toBe("30");
  });
});
