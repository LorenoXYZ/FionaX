import { describe, expect, it } from "vitest";
import { validateRefundCoverageInput as validate } from "@/app/tools/refund-coverage/schema";
import { normalCsv } from "@/tests/tools/refund-coverage/fixtures/normal.fixture";
import { duplicateCsv } from "@/tests/tools/refund-coverage/fixtures/malformed.fixture";
import { boundaryCsv } from "@/tests/tools/refund-coverage/fixtures/boundary.fixture";
describe("CSV validation", () => {
  it("preserves exact large amounts and source rows", () => {
    const result = validate(boundaryCsv);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.input[0]).toMatchObject({ row: 2, amount: 999999999999999999999999999999n });
  });
  it("reports duplicate IDs with the row and field", () => {
    const result = validate(duplicateCsv);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatchObject({ row: 3, field: "id" });
  });
  it("rejects decimal amounts and missing reference", () => {
    for (const csv of [normalCsv.replace(",300,", ",3.00,"), normalCsv.replace("ref-1,pay-1", "ref-1,")]) {
      const result = validate(csv);
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.error.row).toBe(3);
    }
  });
  it("bounds text before parsing and rejects private material", () => {
    expect(validate("x".repeat(65537))).toMatchObject({ ok: false, error: { code: "too_large" } });
    const header = normalCsv.split("\n")[0];
    const rows = Array.from({ length: 201 }, (_, i) => `payment,p${i},,1,native,dest,testnet`);
    expect(validate([header, ...rows].join("\n"))).toMatchObject({ ok: false, error: { code: "too_large" } });
    expect(validate(normalCsv + "\nseed phrase")).toMatchObject({ ok: false, error: { code: "private_material" } });
  });
  it("parses quoted fields and rejects malformed quotes", () => {
    const quoted = normalCsv.replace("merchant-A", '"merchant,A"').replace("merchant-A", '"merchant,A"').replace("merchant-A", '"merchant,A"');
    expect(validate(quoted).ok).toBe(true);
    expect(validate(normalCsv.replace("merchant-A", '"merchant-A')).ok).toBe(false);
  });
});
