import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { FeeTrendsEmptyState } from "@/app/tools/fee-trends/components/FeeTrendsEmptyState";
import { FeeTrendsForm } from "@/app/tools/fee-trends/components/FeeTrendsForm";
import { FeeTrendsResult } from "@/app/tools/fee-trends/components/FeeTrendsResult";
import { copy } from "@/app/tools/fee-trends/copy";
import { runFeeTrends } from "@/app/tools/fee-trends/lib/feeTrends";
import { idlePanelModel, loadSample, replaceInput, resetPanel, withSuccess } from "@/app/tools/fee-trends/lib/panel-model";
import { sampleJson } from "@/app/tools/fee-trends/lib/sample-catalog";
import { incompleteJson } from "./fixtures/incomplete.fixture";

describe("panel interaction", () => {
  it("loads the annotated sample into the form", () => {
    const loaded = loadSample(idlePanelModel());
    expect(loaded.input).toBe(sampleJson());
    const html = renderToStaticMarkup(
      createElement(FeeTrendsForm, {
        value: loaded.input,
        intervalFrom: "",
        intervalTo: "",
        loading: false,
        onValueChange: () => undefined,
        onIntervalFromChange: () => undefined,
        onIntervalToChange: () => undefined,
        onSubmit: () => undefined,
        onLoadSample: () => undefined,
        onReset: () => undefined
      })
    );
    expect(html).toContain(copy.loadSample);
    expect(html).toContain("2026-03-01T00:00:00Z");
  });

  it("replaces the sample with user input and drops the previous idle result", () => {
    const loaded = loadSample(idlePanelModel());
    const replaced = replaceInput(loaded, incompleteJson);
    expect(replaced.input).toBe(incompleteJson);
    expect(replaced.state.status).toBe("idle");
  });

  it("reset does not retain old results", () => {
    const result = runFeeTrends({ raw: sampleJson(), intervalFrom: "", intervalTo: "" });
    const success = withSuccess(loadSample(idlePanelModel()), result);
    const reset = resetPanel(success);
    expect(reset.input).toBe("");
    expect(reset.state.status).toBe("idle");
    const html = renderToStaticMarkup(createElement(FeeTrendsEmptyState));
    expect(html).toContain(copy.empty);
    expect(html).not.toContain("+40 stroops");
  });

  it("renders success markup for the annotated sample", () => {
    const result = runFeeTrends({ raw: sampleJson(), intervalFrom: "", intervalTo: "" });
    const html = renderToStaticMarkup(createElement(FeeTrendsResult, { result }));
    expect(html).toContain(copy.summaryHeading);
    expect(html).toContain("+40 stroops");
    expect(html).toContain(copy.chargedSeries);
    expect(html).toContain(copy.maxFeeSeries);
  });
});
