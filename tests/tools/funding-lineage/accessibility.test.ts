import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { FundingLineageForm } from "@/app/tools/funding-lineage/components/FundingLineageForm";
import { FundingLineagePanel } from "@/app/tools/funding-lineage/components/FundingLineagePanel";
import { FundingLineageResult } from "@/app/tools/funding-lineage/components/FundingLineageResult";
import { ValidationErrors } from "@/app/tools/funding-lineage/components/ValidationErrors";
import { runFundingLineage } from "@/app/tools/funding-lineage/lib/fundingLineage";
import { validateFundingLineageInput } from "@/app/tools/funding-lineage/schema";
import { incompleteDocument } from "./fixtures/incomplete.fixture";
import { normalPaste } from "./fixtures/normal.fixture";
import { keys } from "./fixtures/keys.fixture";

describe("accessibility", () => {
  it("labels summary and detail views for keyboard use", () => {
    const panel = renderToStaticMarkup(createElement(FundingLineagePanel));
    expect(panel).toContain('for="funding-account"');
    expect(panel).toContain('for="funding-network"');
    expect(panel).toContain('for="funding-json"');
    expect(panel).toContain('id="funding-json"');

    const result = runFundingLineage(
      validateFundingLineageInput({
        raw: normalPaste.raw,
        account: normalPaste.account,
        network: normalPaste.network
      })
    );
    const html = renderToStaticMarkup(createElement(FundingLineageResult, { result }));
    expect(html).toContain('role="tablist"');
    expect(html).toContain('role="tab"');
    expect(html).toContain('role="tabpanel"');
    expect(html).toContain("Summary");
    expect(html).toContain("Creation graph");
    expect(html).toContain("Funding paths");
    expect(html).toContain("Open all views on a small screen");
  });

  it("announces validation errors and incomplete evidence", () => {
    const form = renderToStaticMarkup(
      createElement(FundingLineageForm, {
        onSubmit: () => {},
        onReset: () => {},
        loading: false,
        error: "Paste valid JSON."
      })
    );
    expect(form).toContain('aria-invalid="true"');
    expect(form).toContain("Paste valid JSON.");

    const alert = renderToStaticMarkup(
      createElement(ValidationErrors, {
        error: {
          code: "malformed_data",
          message: "One or more create_account rows need a fix.",
          issues: [{ row: 2, field: "transaction_hash", message: "Use the 64-character hexadecimal transaction hash." }]
        }
      })
    );
    expect(alert).toContain('role="alert"');
    expect(alert).toContain("Row 2, field transaction_hash");

    const jsonAlert = renderToStaticMarkup(
      createElement(ValidationErrors, {
        error: {
          code: "malformed_data",
          message: "Paste valid JSON.",
          issues: [{ field: "json", message: "The paste is not valid JSON." }]
        }
      })
    );
    expect(jsonAlert).toContain("JSON paste:");
    expect(jsonAlert).not.toContain("json:");

    const incomplete = runFundingLineage(
      validateFundingLineageInput({
        raw: JSON.stringify(incompleteDocument),
        account: keys.accountB,
        network: "testnet"
      })
    );
    const html = renderToStaticMarkup(createElement(FundingLineageResult, { result: incomplete }));
    expect(html).toContain("Incomplete evidence");
    expect(html).toContain("Missing ancestor");
  });
});
