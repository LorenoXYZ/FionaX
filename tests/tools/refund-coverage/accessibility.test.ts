import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { RefundCoverageResult } from "@/app/tools/refund-coverage/components/RefundCoverageResult";
import { RefundCoverageForm } from "@/app/tools/refund-coverage/components/RefundCoverageForm";
import { validateRefundCoverageInput } from "@/app/tools/refund-coverage/schema";
import { runRefundCoverage } from "@/app/tools/refund-coverage/lib/refundCoverage";
import { normalCsv } from "@/tests/tools/refund-coverage/fixtures/normal.fixture";
describe("keyboard accessible output", () => {
  it("uses labeled inputs, native details and source links", () => {
    const form = renderToStaticMarkup(createElement(RefundCoverageForm, { onSubmit: () => {}, onReset: () => {}, loading: false, error: "Row 3, amount: invalid" }));
    expect(form).toContain('for="refund-csv"');
    expect(form).toContain('aria-invalid="true"');
    expect(form).toContain('role="alert"');
    const parsed = validateRefundCoverageInput(normalCsv);
    if (!parsed.ok) throw new Error(parsed.error.message);
    const html = renderToStaticMarkup(createElement(RefundCoverageResult, { result: runRefundCoverage(parsed.input) }));
    expect(html).toContain("<summary");
    expect(html).toContain('href="#source-row-3"');
    expect(html).toContain('id="source-row-3"');
    expect(html).toContain('aria-labelledby="coverage-summary-title"');
  });
});
