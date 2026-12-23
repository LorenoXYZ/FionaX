import { describe, expect, it } from "vitest";
import { resetSignerReviewState } from "@/app/tools/signer-review/hooks/useSignerReview";
import { createSignerReviewController } from "@/app/tools/signer-review/lib/session";
import { SAMPLE_JSON, SAMPLE_WINDOW } from "@/app/tools/signer-review/sample";
import { unusedKey } from "@/tests/tools/signer-review/fixtures/normal.fixture";

describe("hook reset", () => {
  it("returns the idle session used by the hook", () => {
    expect(resetSignerReviewState()).toEqual({
      document: "",
      window: { start: "", end: "" },
      state: { status: "idle" }
    });
  });

  it("drops previous results so a later inspect cannot revive them", () => {
    const controller = createSignerReviewController();
    controller.load(SAMPLE_JSON, SAMPLE_WINDOW);
    const reviewed = controller.inspect();
    expect(reviewed.state.status).toBe("success");
    const generationAfterReview = controller.getGeneration();

    const cleared = controller.reset();
    expect(cleared.state).toEqual({ status: "idle" });
    expect(cleared.document).toBe("");
    expect(controller.getGeneration()).toBeGreaterThan(generationAfterReview);
    expect(JSON.stringify(controller.getSession())).not.toContain(unusedKey);

    controller.load(SAMPLE_JSON, SAMPLE_WINDOW);
    const again = controller.inspect();
    expect(again.state.status).toBe("success");
    controller.reset();
    expect(controller.getSession().state.status).toBe("idle");
  });
});
