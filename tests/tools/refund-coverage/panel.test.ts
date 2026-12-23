import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { RefundCoveragePanel } from "@/app/tools/refund-coverage/components/RefundCoveragePanel";
import { RefundCoverageResult } from "@/app/tools/refund-coverage/components/RefundCoverageResult";
import { coverageState } from "@/app/tools/refund-coverage/hooks/coverage-state";
import { validateRefundCoverageInput } from "@/app/tools/refund-coverage/schema";
import { runRefundCoverage } from "@/app/tools/refund-coverage/lib/refundCoverage";
import { normalCsv } from "@/tests/tools/refund-coverage/fixtures/normal.fixture";
describe("panel", () => {
  it("offers sample, import, paste, reset and offline guidance", () => {
    const html = renderToStaticMarkup(createElement(RefundCoveragePanel));
    for (const text of ["Load annotated sample", "Load a local CSV file", "Reset", "Processing stays in this browser"]) expect(html).toContain(text);
    expect(html).toContain('id="refund-csv"');
  });
  it("moves from the loaded sample to results and clears them on reset", () => {
    const parsed = validateRefundCoverageInput(normalCsv);
    if (!parsed.ok) throw new Error(parsed.error.message);
    const result = runRefundCoverage(parsed.input);
    const success = coverageState({ status: "loading" }, { type: "success", result });
    expect(success.status).toBe("success");
    const html = renderToStaticMarkup(createElement(RefundCoverageResult, { result }));
    expect(html).toContain("500 minor units applied");
    expect(coverageState(success, { type: "reset" })).toEqual({ status: "idle" });
  });
});
