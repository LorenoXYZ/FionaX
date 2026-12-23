import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PaymentCalendarForm } from "@/app/tools/payment-calendar/components/PaymentCalendarForm";
import { PaymentCalendarEmptyState } from "@/app/tools/payment-calendar/components/PaymentCalendarEmptyState";
import { PaymentCalendarResult } from "@/app/tools/payment-calendar/components/PaymentCalendarResult";
import { ValidationIssues } from "@/app/tools/payment-calendar/components/ValidationIssues";
import { ViewTabs } from "@/app/tools/payment-calendar/components/ViewTabs";
import { analyzeExport } from "@/app/tools/payment-calendar/lib/paymentCalendar";
import { SAMPLE_EXPORT } from "@/app/tools/payment-calendar/lib/sample-export";
import { emptyRecordsExport } from "./fixtures/incomplete.fixture";

describe("accessibility", () => {
  it("labels the export field and action buttons", () => {
    const html = renderToStaticMarkup(
      createElement(PaymentCalendarForm, {
        draft: "",
        loading: false,
        onDraftChange: () => undefined,
        onSubmit: () => undefined,
        onLoadSample: () => undefined,
        onReset: () => undefined
      })
    );
    expect(html).toContain('for="payment-calendar-export"');
    expect(html).toContain('id="payment-calendar-export"');
    expect(html).toContain("Analyze export");
    expect(html).toContain("Load sample");
    expect(html).toContain("Reset");
  });

  it("exposes keyboard tabs and source-linked findings", () => {
    const tabs = renderToStaticMarkup(createElement(ViewTabs, { view: "summary", onChange: () => undefined }));
    expect(tabs).toContain('role="tablist"');
    expect(tabs).toContain('role="tab"');
    expect(tabs).toContain('aria-selected="true"');

    const result = analyzeExport(SAMPLE_EXPORT);
    const html = renderToStaticMarkup(createElement(PaymentCalendarResult, { result }));
    expect(html).toContain('role="status"');
    expect(html).toContain('role="tabpanel"');
    expect(html).toContain("Estimate");
    expect(html).toContain('href="#payment-row-');
    expect(html).toContain("Row 1");
  });

  it("announces invalid input and empty results", () => {
    const errorHtml = renderToStaticMarkup(
      createElement(ValidationIssues, {
        error: {
          code: "malformed_json",
          message: "The paste is not valid JSON.",
          issues: [{ code: "malformed_json", message: "JSON.parse failed.", field: "export" }]
        }
      })
    );
    expect(errorHtml).toContain('role="alert"');
    expect(errorHtml).toContain("field export");

    const empty = analyzeExport(emptyRecordsExport);
    const emptyHtml = renderToStaticMarkup(createElement(PaymentCalendarResult, { result: empty }));
    expect(emptyHtml).toContain("Empty result");
    expect(emptyHtml).not.toContain('role="tablist"');

    const idle = renderToStaticMarkup(createElement(PaymentCalendarEmptyState));
    expect(idle).toContain("Annotated sample");
  });
});
