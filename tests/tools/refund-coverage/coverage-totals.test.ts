import { describe, expect, it } from "vitest";
import { validateRefundCoverageInput } from "@/app/tools/refund-coverage/schema";
import { runRefundCoverage } from "@/app/tools/refund-coverage/lib/refundCoverage";
import { normalCsv } from "@/tests/tools/refund-coverage/fixtures/normal.fixture";
import { incompleteCsv } from "@/tests/tools/refund-coverage/fixtures/incomplete.fixture";
import { boundaryCsv } from "@/tests/tools/refund-coverage/fixtures/boundary.fixture";
function run(csv: string) { const parsed = validateRefundCoverageInput(csv); if (!parsed.ok) throw new Error(parsed.error.message); return runRefundCoverage(parsed.input); }
describe("coverage totals", () => {
  it("applies two partial refunds exactly", () => {
    expect(run(normalCsv)).toMatchObject({ status: "complete", coverage: [{ applied: 500n, remaining: 500n, refunds: [{ id: "ref-1" }, { id: "ref-2" }] }], unapplied: [] });
  });
  it("separately lists unknown and over-refund rows", () => {
    expect(run(incompleteCsv)).toMatchObject({ status: "incomplete", coverage: [{ applied: 0n, remaining: 100n }], unapplied: [{ reason: "unknown_reference" }, { reason: "over_refund" }] });
  });
  it("keeps the first partial refund when the next would exceed the remainder", () => {
    expect(run(normalCsv.replace("ref-2,pay-1,200", "ref-2,pay-1,800"))).toMatchObject({
      status: "incomplete", coverage: [{ applied: 300n, remaining: 700n, refunds: [{ id: "ref-1" }] }],
      unapplied: [{ refund: { id: "ref-2" }, reason: "over_refund" }]
    });
  });
  it("does exact boundary arithmetic even when refund precedes payment", () => {
    expect(run(boundaryCsv).coverage[0].remaining).toBe(0n);
  });
});
