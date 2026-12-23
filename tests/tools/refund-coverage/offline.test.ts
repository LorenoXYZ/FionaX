import { afterEach, describe, expect, it, vi } from "vitest";
import { validateRefundCoverageInput } from "@/app/tools/refund-coverage/schema";
import { runRefundCoverage } from "@/app/tools/refund-coverage/lib/refundCoverage";
import { normalCsv } from "@/tests/tools/refund-coverage/fixtures/normal.fixture";
afterEach(() => vi.unstubAllGlobals());
describe("offline processing", () => {
  it("calculates the sample while fetch is blocked", () => {
    const blocked = vi.fn(() => { throw new Error("Network disabled"); });
    vi.stubGlobal("fetch", blocked);
    const parsed = validateRefundCoverageInput(normalCsv);
    if (!parsed.ok) throw new Error(parsed.error.message);
    expect(runRefundCoverage(parsed.input).coverage[0].applied).toBe(500n);
    expect(blocked).not.toHaveBeenCalled();
  });
});
