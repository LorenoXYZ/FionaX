import { describe, expect, it } from "vitest";
import {
  analyzeDraft,
  idlePanel,
  loadSamplePanel,
  replaceDraftPanel,
  resetPanel
} from "@/app/tools/payment-calendar/lib/panel-state";
import { SAMPLE_EXPORT } from "@/app/tools/payment-calendar/lib/sample-export";
import { compactNormalExport } from "./fixtures/normal.fixture";
import { malformedJson } from "./fixtures/malformed.fixture";

describe("panel interaction", () => {
  it("loads the sample, analyzes it, replaces it, and does not keep the old calendar", () => {
    let state = idlePanel();
    state = loadSamplePanel();
    expect(state.draft).toBe(SAMPLE_EXPORT);
    expect(state.result).toBeNull();

    state = analyzeDraft(state.draft);
    expect(state.status).toBe("success");
    expect(state.result?.series.length).toBeGreaterThan(1);
    const firstCount = state.result?.payments.length;

    state = replaceDraftPanel(compactNormalExport);
    expect(state.status).toBe("idle");
    expect(state.result).toBeNull();

    state = analyzeDraft(state.draft);
    expect(state.result?.payments.length).not.toBe(firstCount);

    state = analyzeDraft(malformedJson);
    expect(state.status).toBe("error");
    expect(state.result).toBeNull();
    expect(state.error?.issues[0]?.field).toBe("export");
  });

  it("reset returns to a blank idle panel", () => {
    const analyzed = analyzeDraft(SAMPLE_EXPORT);
    expect(analyzed.result).not.toBeNull();
    expect(resetPanel()).toEqual(idlePanel(""));
  });
});
