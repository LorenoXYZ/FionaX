import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ActivityWindowsView } from "@/app/tools/signer-review/components/ActivityWindowsView";
import { SignerReviewPanel } from "@/app/tools/signer-review/components/SignerReviewPanel";
import { SignerReviewResult } from "@/app/tools/signer-review/components/SignerReviewResult";
import { SignerReviewSummary } from "@/app/tools/signer-review/components/SignerReviewSummary";
import { ValidationErrors } from "@/app/tools/signer-review/components/ValidationErrors";
import { runSignerReview } from "@/app/tools/signer-review/lib/signerReview";
import { validateSignerReviewInput } from "@/app/tools/signer-review/schema";
import { normalJson, normalWindow } from "@/tests/tools/signer-review/fixtures/normal.fixture";

describe("accessibility", () => {
  it("labels the idle form and keeps controls keyboard reachable", () => {
    const html = renderToStaticMarkup(createElement(SignerReviewPanel));
    expect(html).toContain('for="signer-window-start"');
    expect(html).toContain('id="signer-window-start"');
    expect(html).toContain('for="signer-window-end"');
    expect(html).toContain('for="signer-review-json"');
    expect(html).toContain('id="signer-review-json"');
    expect(html).toContain("Local processing only");
  });

  it("renders summary and detail views with headings, captions, and focusable findings", () => {
    const validated = validateSignerReviewInput(normalJson, normalWindow.start, normalWindow.end);
    expect(validated.ok).toBe(true);
    if (!validated.ok) return;
    const result = runSignerReview(validated.input);
    const summary = renderToStaticMarkup(createElement(SignerReviewSummary, { result }));
    expect(summary).toContain("Review summary");
    expect(summary).toContain("Every listed signer with coverage dates");
    expect(summary).toContain("Coverage");
    expect(summary).toContain("md:hidden");
    expect(summary).toContain("md:block");

    const detail = renderToStaticMarkup(
      createElement(ActivityWindowsView, { groups: result.groups, selectedRow: 0, onSelect: () => {} })
    );
    expect(detail).toContain("Keys grouped by last observed use");
    expect(detail).toContain('tabindex="0"');
    expect(detail).toContain("Coverage");

    const resultHtml = renderToStaticMarkup(createElement(SignerReviewResult, { result }));
    expect(resultHtml).toContain('role="tablist"');
    expect(resultHtml).toContain('role="tab"');
    expect(resultHtml).toContain("Summary");
    expect(resultHtml).toContain("Detail");
  });

  it("announces validation errors with field references", () => {
    const html = renderToStaticMarkup(
      createElement(ValidationErrors, {
        error: {
          code: "malformed_data",
          message: "Fix the referenced rows or fields.",
          issues: [{ path: "signers[0].key", message: "ed25519_public_key must be a valid public G… key." }]
        }
      })
    );
    expect(html).toContain('role="alert"');
    expect(html).toContain("signers[0].key");
  });
});
