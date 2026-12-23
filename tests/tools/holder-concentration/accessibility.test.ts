import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { HolderConcentrationForm } from "@/app/tools/holder-concentration/components/HolderConcentrationForm";
import { HolderConcentrationPanel } from "@/app/tools/holder-concentration/components/HolderConcentrationPanel";
import { HolderConcentrationResult } from "@/app/tools/holder-concentration/components/HolderConcentrationResult";
import { HolderRankingView } from "@/app/tools/holder-concentration/components/HolderRankingView";
import { ShareCurveView } from "@/app/tools/holder-concentration/components/ShareCurveView";
import { runHolderConcentration } from "@/app/tools/holder-concentration/lib/holderConcentration";
import { validateHolderConcentrationInput } from "@/app/tools/holder-concentration/schema";
import { normalJson } from "@/tests/tools/holder-concentration/fixtures/normal.fixture";

function sampleResult() {
  const validated = validateHolderConcentrationInput(normalJson);
  if (!validated.ok) throw new Error("sample invalid");
  const ran = runHolderConcentration(validated.input);
  if (!ran.ok) throw new Error("sample failed");
  return ran.result;
}

describe("accessibility", () => {
  it("labels the snapshot, Top-N and file controls", () => {
    const html = renderToStaticMarkup(createElement(HolderConcentrationPanel));
    expect(html).toContain('for="holder-snapshot"');
    expect(html).toContain('id="holder-snapshot"');
    expect(html).toContain('for="holder-topn"');
    expect(html).toContain('for="holder-file"');
    expect(html).toContain("Load sample");
    expect(html).toContain("Reset");
  });

  it("exposes validation state on the textarea", () => {
    const html = renderToStaticMarkup(
      createElement(HolderConcentrationForm, {
        value: "",
        topN: "5",
        loading: false,
        error: "Paste a snapshot object first.",
        onValueChange: () => {},
        onTopNChange: () => {},
        onSubmit: () => {},
        onReset: () => {},
        onLoadSample: () => {},
        onFileError: () => {}
      })
    );
    expect(html).toContain('aria-invalid="true"');
    expect(html).toContain("Paste a snapshot object first.");
  });

  it("renders keyboard-reachable summary and detail tables", () => {
    const result = sampleResult();
    const ranking = renderToStaticMarkup(createElement(HolderRankingView, { ranking: result.ranking }));
    const shares = renderToStaticMarkup(createElement(ShareCurveView, { curve: result.curve }));
    const combined = renderToStaticMarkup(createElement(HolderConcentrationResult, { result }));
    expect(ranking).toContain("<caption");
    expect(ranking).toContain('id="holder-row-1"');
    expect(shares).toContain('aria-expanded="false"');
    expect(shares).toContain("Show source");
    expect(combined).toContain("Normalized holders");
    expect(combined).toContain("Top-5 shares");
    expect(combined).toContain("observed matching balances only");
  });
});
