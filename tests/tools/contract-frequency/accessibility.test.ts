import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ContractFrequencyPanel } from "@/app/tools/contract-frequency/components/ContractFrequencyPanel";
import { CallCountsView } from "@/app/tools/contract-frequency/components/CallCountsView";
import { InvocationWalkView } from "@/app/tools/contract-frequency/components/InvocationWalkView";
import { copy } from "@/app/tools/contract-frequency/copy";
import { analyzeInvocations } from "@/app/tools/contract-frequency/lib/contractFrequency";
import { SAMPLE_INPUT } from "@/app/tools/contract-frequency/lib/sample";
import type { FrequencyState } from "@/app/tools/contract-frequency/types";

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

describe("keyboard accessible summary and detail views", () => {
  beforeEach(() => {
    mock.draft = SAMPLE_INPUT;
    mock.state = { status: "success", result: analyzeInvocations(SAMPLE_INPUT) };
  });

  it("labels the input and keeps native controls for keyboard use", () => {
    const output = renderToStaticMarkup(createElement(ContractFrequencyPanel));
    expect(output).toContain('for="contract-frequency-input"');
    expect(output).toContain('id="contract-frequency-input"');
    expect(output).toContain('type="submit"');
    expect(output).toContain('type="button"');
    expect(output).toContain('aria-live="polite"');
  });

  it("exposes summary and detail structures that work with the keyboard", () => {
    const result = analyzeInvocations(SAMPLE_INPUT);
    const summary = renderToStaticMarkup(createElement(CallCountsView, { counts: result.counts }));
    const detail = renderToStaticMarkup(createElement(InvocationWalkView, { walk: result.walk }));
    expect(summary).toContain("<table");
    expect(summary).toContain("<summary");
    expect(summary).toContain(copy.drillDown);
    expect(detail).toContain("<summary");
    expect(detail).toContain(copy.keyboardHint);
    expect(detail).toContain(copy.parentPathLabel);
  });

  it("announces empty and incomplete outcomes as status regions", () => {
    mock.state = { status: "success", result: analyzeInvocations('{"network":"mainnet","invocations":[]}') };
    expect(renderToStaticMarkup(createElement(ContractFrequencyPanel))).toContain('role="status"');
  });
});
