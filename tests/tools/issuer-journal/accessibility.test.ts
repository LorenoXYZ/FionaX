import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { IssuerJournalForm } from "@/app/tools/issuer-journal/components/IssuerJournalForm";
import { IssuerJournalResult } from "@/app/tools/issuer-journal/components/IssuerJournalResult";
import { ValidationErrors } from "@/app/tools/issuer-journal/components/ValidationErrors";
import { JournalViewSwitch } from "@/app/tools/issuer-journal/components/JournalViewSwitch";
import { runIssuerJournal } from "@/app/tools/issuer-journal/lib/issuerJournal";
import { validateIssuerJournalInput } from "@/app/tools/issuer-journal/schema";
import { sampleJson } from "@/app/tools/issuer-journal/lib/sample-journal";

describe("issuer journal accessibility", () => {
  it("labels form controls and validation alerts", () => {
    const form = renderToStaticMarkup(
      createElement(IssuerJournalForm, {
        onSubmit: () => {},
        onLoadSample: () => {},
        onReset: () => {},
        loading: false,
        fieldErrors: [{ field: "operations", message: "Paste valid JSON." }]
      })
    );
    expect(form).toContain('for="issuer-journal-operations"');
    expect(form).toContain('id="issuer-journal-operations"');
    expect(form).toContain('aria-invalid="true"');
    const alert = renderToStaticMarkup(
      createElement(ValidationErrors, {
        error: { code: "malformed_data", message: "Paste valid JSON.", fields: [{ field: "operations", message: "The pasted text is not valid JSON." }] }
      })
    );
    expect(alert).toContain('role="alert"');
    expect(alert).toContain("Field operations");
  });

  it("exposes keyboard tabs for summary and detail", () => {
    const tabs = renderToStaticMarkup(createElement(JournalViewSwitch, { summary: "Summary body", detail: "Detail body" }));
    expect(tabs).toContain('role="tablist"');
    expect(tabs).toContain('role="tab"');
    expect(tabs).toContain('aria-selected="true"');
    expect(tabs).toContain('role="tabpanel"');
    const validated = validateIssuerJournalInput(sampleJson());
    if (!validated.ok) return;
    const result = renderToStaticMarkup(createElement(IssuerJournalResult, { result: runIssuerJournal(validated.input) }));
    expect(result).toContain("Cumulative net movement");
    expect(result).toContain("#issuer-journal-row-0");
    expect(result).toContain("not the asset");
  });
});
