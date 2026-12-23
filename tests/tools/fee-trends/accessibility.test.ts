import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { FeeTrendsEmptyState } from "@/app/tools/fee-trends/components/FeeTrendsEmptyState";
import { FeeTrendsForm } from "@/app/tools/fee-trends/components/FeeTrendsForm";
import { FeeTrendsPanel } from "@/app/tools/fee-trends/components/FeeTrendsPanel";
import { FeeTrendsResult } from "@/app/tools/fee-trends/components/FeeTrendsResult";
import { copy } from "@/app/tools/fee-trends/copy";
import { runFeeTrends } from "@/app/tools/fee-trends/lib/feeTrends";
import { normalJson } from "./fixtures/normal.fixture";

describe("fee trends accessibility", () => {
  it("exposes labeled controls and keyboard guidance on the idle panel", () => {
    const html = renderToStaticMarkup(createElement(FeeTrendsPanel));
    expect(html).toContain('for="fee-trends-json"');
    expect(html).toContain('id="fee-trends-json"');
    expect(html).toContain('for="fee-trends-interval-from"');
    expect(html).toContain('id="fee-trends-interval-from"');
    expect(html).toContain(copy.keyboardHelp);
    expect(html).toContain(copy.skipToResults);
    expect(html).toContain("<summary");
  });

  it("marks invalid input for assistive tech", () => {
    const html = renderToStaticMarkup(
      createElement(FeeTrendsForm, {
        value: "{",
        intervalFrom: "",
        intervalTo: "",
        loading: false,
        error: copy.errors.malformed_data,
        onValueChange: () => undefined,
        onIntervalFromChange: () => undefined,
        onIntervalToChange: () => undefined,
        onSubmit: () => undefined,
        onLoadSample: () => undefined,
        onReset: () => undefined
      })
    );
    expect(html).toContain('aria-invalid="true"');
    expect(html).toContain(copy.errors.malformed_data);
  });

  it("makes summary and detail views keyboard reachable", () => {
    const result = runFeeTrends({ raw: normalJson, intervalFrom: "", intervalTo: "" });
    const html = renderToStaticMarkup(createElement(FeeTrendsResult, { result }));
    expect(html).toContain(`id="fee-trends-summary-heading"`);
    expect(html).toContain(copy.detailHeading);
    expect(html).toContain("<details");
    expect(html).toContain("<table");
    expect(html).toContain("<caption");
    expect(html).toContain('tabindex="0"');
    expect(html).toContain(copy.trendsScrollLabel);
    expect(html).toContain('href="#fee-sample-0"');
  });

  it("keeps empty-state documentation available without pointer-only widgets", () => {
    const html = renderToStaticMarkup(createElement(FeeTrendsEmptyState));
    expect(html).toContain("<details");
    expect(html).toContain("<summary");
    expect(html).toContain(copy.unitsNote);
  });
});
