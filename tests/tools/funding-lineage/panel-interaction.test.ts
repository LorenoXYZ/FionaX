import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { FundingLineageForm } from "@/app/tools/funding-lineage/components/FundingLineageForm";
import { FundingLineagePanel } from "@/app/tools/funding-lineage/components/FundingLineagePanel";
import { FundingLineageResult } from "@/app/tools/funding-lineage/components/FundingLineageResult";
import { loadAnnotatedSample } from "@/app/tools/funding-lineage/lib/sample";
import { createFundingLineageSession } from "@/app/tools/funding-lineage/lib/session";
import { incompleteDocument } from "./fixtures/incomplete.fixture";
import { keys } from "./fixtures/keys.fixture";

describe("panel interaction", () => {
  it("exposes load, replace, and reset controls before any result is shown", () => {
    const html = renderToStaticMarkup(createElement(FundingLineagePanel));
    expect(html).toContain("Load sample");
    expect(html).toContain("Reset");
    expect(html).toContain("Trace funding");
    expect(html).toContain("Load the annotated sample");
  });

  it("loads the sample, accepts replacement input, and drops the old result on reset", () => {
    const session = createFundingLineageSession();
    const sample = loadAnnotatedSample();
    const loaded = session.submit({ raw: sample.raw, account: sample.account, network: sample.network });
    expect(loaded.status).toBe("success");
    if (loaded.status === "success") {
      const html = renderToStaticMarkup(createElement(FundingLineageResult, { result: loaded.result }));
      expect(html).toContain("Earliest supported funding path");
      expect(html).toContain("Shared funding sources");
    }

    const replaced = session.submit({
      raw: JSON.stringify(incompleteDocument),
      account: keys.accountB,
      network: "testnet"
    });
    expect(replaced.status).toBe("success");
    if (replaced.status === "success") {
      expect(replaced.result.status).toBe("incomplete");
      const html = renderToStaticMarkup(createElement(FundingLineageResult, { result: replaced.result }));
      expect(html).toContain("Missing ancestor");
      expect(html).not.toContain("Load sample");
    }

    session.reset();
    expect(session.getState().status).toBe("idle");
    const form = renderToStaticMarkup(
      createElement(FundingLineageForm, { onSubmit: () => {}, onReset: () => {}, loading: false })
    );
    expect(form).toContain('id="funding-json"');
  });
});
