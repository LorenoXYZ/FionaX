import { describe, expect, it } from "vitest";
import { analyzeDraft, loadSamplePanel, replaceDraftPanel, resetPanel } from "@/app/tools/payment-calendar/lib/panel-state";
import { SAMPLE_EXPORT } from "@/app/tools/payment-calendar/lib/sample-export";
import { twoPaymentExport } from "./fixtures/incomplete.fixture";

describe("hook reset", () => {
  it("clears success, incomplete, and error outcomes", () => {
    const success = analyzeDraft(SAMPLE_EXPORT);
    expect(success.status).toBe("success");
    expect(resetPanel().result).toBeNull();
    expect(resetPanel().error).toBeNull();
    expect(resetPanel().draft).toBe("");

    const incomplete = analyzeDraft(twoPaymentExport);
    expect(incomplete.result?.kind).toBe("incomplete");
    expect(replaceDraftPanel("").result).toBeNull();

    const loaded = loadSamplePanel();
    expect(loaded.draft).toBe(SAMPLE_EXPORT);
    expect(resetPanel().draft).toBe("");
  });
});
