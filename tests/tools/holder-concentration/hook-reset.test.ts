import { describe, expect, it } from "vitest";
import { idleSession, reduceHolderSession } from "@/app/tools/holder-concentration/lib/holder-state";
import { analyzeSession, loadSample } from "@/app/tools/holder-concentration/lib/panel-session";
import { toolError } from "@/app/tools/holder-concentration/lib/holderConcentration.errors";

describe("hook reset", () => {
  it("clears a successful result back to idle", () => {
    const success = analyzeSession(loadSample(idleSession));
    expect(success.state.status).toBe("success");
    const reset = reduceHolderSession(success, { type: "reset" });
    expect(reset.state.status).toBe("idle");
    expect(reset.draft).toBe("");
    expect("result" in reset.state).toBe(false);
  });

  it("clears a validation error and the draft", () => {
    const failed = reduceHolderSession(idleSession, {
      type: "submitError",
      error: toolError("malformed_data")
    });
    const reset = reduceHolderSession(failed, { type: "reset" });
    expect(reset.state.status).toBe("idle");
    expect(reset.draft).toBe("");
  });

  it("does not keep a previous result after loading a new sample draft", () => {
    const success = analyzeSession(loadSample(idleSession));
    const reloaded = reduceHolderSession(success, { type: "loadSample" });
    expect(reloaded.state.status).toBe("idle");
    expect(reloaded.draft.length).toBeGreaterThan(0);
  });
});
