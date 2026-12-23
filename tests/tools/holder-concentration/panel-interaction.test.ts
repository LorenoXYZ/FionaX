import { describe, expect, it } from "vitest";
import { analyzeSession, createIdleSession, loadSample, replaceDraft, resetSession } from "@/app/tools/holder-concentration/lib/panel-session";
import { SAMPLE_EXPECTED, SAMPLE_JSON } from "@/app/tools/holder-concentration/lib/sample";
import { formatAmount } from "@/app/tools/holder-concentration/lib/format";
import { malformedJson } from "@/tests/tools/holder-concentration/fixtures/malformed.fixture";
import { SAMPLE_HOLDER_A } from "@/app/tools/holder-concentration/lib/sample";

describe("panel interaction", () => {
  it("loads the annotated sample and reports the expected observed total", () => {
    const loaded = analyzeSession(loadSample(createIdleSession()));
    expect(loaded.draft).toBe(SAMPLE_JSON);
    expect(loaded.state.status).toBe("success");
    if (loaded.state.status !== "success") return;
    expect(formatAmount(loaded.state.result.curve.observedTotalStroops)).toBe(SAMPLE_EXPECTED.observedTotal);
    expect(loaded.state.result.ranking.holders).toHaveLength(SAMPLE_EXPECTED.matchingHolders);
  });

  it("replaces the sample with new input and drops the previous result", () => {
    const loaded = analyzeSession(loadSample(createIdleSession()));
    const replaced = analyzeSession(replaceDraft(loaded, malformedJson));
    expect(replaced.state.status).toBe("error");
    expect(replaced.draft).toBe(malformedJson);
  });

  it("resets without retaining the previous ranking", () => {
    const loaded = analyzeSession(loadSample(createIdleSession()));
    const custom = JSON.stringify({
      network: "testnet",
      snapshotAt: "2026-12-07",
      complete: true,
      asset: {
        asset_type: "credit_alphanum4",
        asset_code: "USD",
        asset_issuer: "GDUKMGUGDZQK6YHYA5Z6AY2G4XDSZPSZ3SW5UN3ARVMO6QSRDWP5YLEX"
      },
      records: [
        {
          account_id: SAMPLE_HOLDER_A,
          asset_type: "credit_alphanum4",
          asset_code: "USD",
          asset_issuer: "GDUKMGUGDZQK6YHYA5Z6AY2G4XDSZPSZ3SW5UN3ARVMO6QSRDWP5YLEX",
          balance: "3.0000000"
        }
      ]
    });
    const replaced = analyzeSession(replaceDraft(loaded, custom));
    expect(replaced.state.status).toBe("success");
    const reset = resetSession();
    expect(reset.state.status).toBe("idle");
    expect(reset.draft).toBe("");
    expect(reset.topN).toBe("5");
  });
});
