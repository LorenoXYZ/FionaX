import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SignerReviewForm } from "@/app/tools/signer-review/components/SignerReviewForm";
import { SignerReviewPanel } from "@/app/tools/signer-review/components/SignerReviewPanel";
import { createSignerReviewController } from "@/app/tools/signer-review/lib/session";
import { SAMPLE_JSON, SAMPLE_WINDOW } from "@/app/tools/signer-review/sample";
import { unusedKey, sharedKey } from "@/tests/tools/signer-review/fixtures/normal.fixture";
import { incompleteJson, incompleteWindow } from "@/tests/tools/signer-review/fixtures/incomplete.fixture";

describe("panel interaction", () => {
  it("exposes load, inspect, replace, and reset controls", () => {
    const html = renderToStaticMarkup(createElement(SignerReviewPanel));
    expect(html).toContain("Load sample");
    expect(html).toContain("Review signers");
    expect(html).toContain("Reset");
    expect(html).toContain("Replace the pasted JSON");
  });

  it("loads the sample, replaces it, and does not keep old findings after reset", () => {
    const controller = createSignerReviewController();
    controller.load(SAMPLE_JSON, SAMPLE_WINDOW);
    const loaded = controller.inspect();
    expect(loaded.state.status).toBe("success");
    if (loaded.state.status !== "success") return;
    expect(loaded.state.result.joined.some((row) => row.key === unusedKey)).toBe(true);
    expect(loaded.state.result.joined.some((row) => row.key === sharedKey)).toBe(true);

    controller.replace(incompleteJson);
    controller.load(incompleteJson, incompleteWindow);
    const replaced = controller.inspect();
    expect(replaced.state.status).toBe("incomplete");
    if (replaced.state.status !== "incomplete") return;
    expect(replaced.state.result.joined.some((row) => row.key === unusedKey)).toBe(true);
    expect(replaced.state.result.joined.some((row) => row.key === sharedKey)).toBe(false);

    const cleared = controller.reset();
    expect(cleared.state.status).toBe("idle");
    expect(cleared.document).toBe("");
    expect(JSON.stringify(cleared)).not.toContain(sharedKey);
  });

  it("keeps form fields labeled while a review is running", () => {
    const html = renderToStaticMarkup(
      createElement(SignerReviewForm, {
        document: SAMPLE_JSON,
        window: SAMPLE_WINDOW,
        loading: true,
        onDocumentChange: () => {},
        onWindowChange: () => {},
        onSubmit: () => {},
        onReset: () => {},
        onLoadSample: () => {}
      })
    );
    expect(html).toContain("Reviewing…");
    expect(html).toContain('for="signer-review-json"');
  });
});
