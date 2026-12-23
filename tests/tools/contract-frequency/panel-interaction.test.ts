import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ContractFrequencyPanel } from "@/app/tools/contract-frequency/components/ContractFrequencyPanel";
import { copy } from "@/app/tools/contract-frequency/copy";
import { analyzeInvocations } from "@/app/tools/contract-frequency/lib/contractFrequency";
import { SAMPLE_INPUT } from "@/app/tools/contract-frequency/lib/sample";
import type { FrequencyState } from "@/app/tools/contract-frequency/types";
import { emptyExport } from "./fixtures/boundary.fixture";
import { truncatedExport } from "./fixtures/incomplete.fixture";
import { notJson } from "./fixtures/malformed.fixture";

const mock = vi.hoisted(() => ({
  draft: "",
  state: { status: "idle" } as FrequencyState
}));

vi.mock("@/app/tools/contract-frequency/hooks/useContractFrequency", () => ({
  useContractFrequency: () => ({
    draft: mock.draft,
    state: mock.state,
    submit: vi.fn(),
    onDraftChange: vi.fn(),
    onLoadSample: vi.fn(),
    reset: vi.fn()
  })
}));

function html() {
  return renderToStaticMarkup(createElement(ContractFrequencyPanel));
}

describe("panel interaction states", () => {
  beforeEach(() => {
    mock.draft = "";
    mock.state = { status: "idle" };
  });

  it("offers sample load, replace and reset controls before any result", () => {
    const output = html();
    expect(output).toContain(copy.loadSample);
    expect(output).toContain(copy.reset);
    expect(output).toContain(copy.replaceHint);
    expect(output).toContain(copy.expectedTitle);
  });

  it("shows the sample summary after a successful explore", () => {
    mock.draft = SAMPLE_INPUT;
    mock.state = { status: "success", result: analyzeInvocations(SAMPLE_INPUT) };
    const output = html();
    expect(output).toContain(copy.summaryTitle);
    expect(output).toContain(copy.detailTitle);
    expect(output).toContain("sample-committed");
  });

  it("distinguishes invalid input, empty results and incomplete evidence", () => {
    mock.state = { status: "error", error: { code: "malformed_data", issues: [{ field: "$", message: "The paste is not valid JSON." }] } };
    expect(html()).toContain(copy.errors.malformed_data);
    mock.state = { status: "success", result: analyzeInvocations(emptyExport) };
    expect(html()).toContain(copy.emptyResultTitle);
    mock.state = { status: "success", result: analyzeInvocations(truncatedExport) };
    expect(html()).toContain(copy.incompleteTitle);
    expect(notJson.startsWith("{")).toBe(true);
  });
});
