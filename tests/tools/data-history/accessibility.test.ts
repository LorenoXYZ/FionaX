import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DataHistoryForm } from "@/app/tools/data-history/components/DataHistoryForm";
import { DataHistoryResult } from "@/app/tools/data-history/components/DataHistoryResult";
import { ValidationErrorList } from "@/app/tools/data-history/components/ValidationErrorList";
import { runDataHistory } from "@/app/tools/data-history/lib/dataHistory";
import { emptyRecordsDocument } from "./fixtures/boundary.fixture";
import { incompleteDocument } from "./fixtures/incomplete.fixture";
import { normalDocument } from "./fixtures/normal.fixture";

describe("accessibility", () => {
  it("labels the paste field and exposes invalid state", () => {
    const html = renderToStaticMarkup(createElement(DataHistoryForm, { onSubmit: () => {}, onReset: () => {}, loading: false, invalid: true }));
    expect(html).toContain('for="data-history-json"');
    expect(html).toContain('id="data-history-json"');
    expect(html).toContain('aria-invalid="true"');
  });

  it("makes summary and detail views keyboard reachable", () => {
    const html = renderToStaticMarkup(createElement(DataHistoryResult, { result: runDataHistory(normalDocument) }));
    expect(html).toContain('id="data-history-summary"');
    expect(html).toContain("tabindex=\"0\"");
    expect(html).toContain("<details");
    expect(html).toContain("<summary");
    expect(html).toContain('href="#source-row-1"');
  });

  it("announces validation errors and distinguishes empty and incomplete outcomes", () => {
    const errors = renderToStaticMarkup(
      createElement(ValidationErrorList, { errors: [{ code: "malformed_data", field: "records[0].value", row: 1, message: "bad base64" }] })
    );
    expect(errors).toContain('role="alert"');
    expect(errors).toContain("Row 1");

    const empty = renderToStaticMarkup(createElement(DataHistoryResult, { result: runDataHistory(emptyRecordsDocument) }));
    expect(empty).toContain("No successful manage_data changes");

    const incomplete = renderToStaticMarkup(createElement(DataHistoryResult, { result: runDataHistory(incompleteDocument) }));
    expect(incomplete).toContain("gaps or missing fields");
  });
});
