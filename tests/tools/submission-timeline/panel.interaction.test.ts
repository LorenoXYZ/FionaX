import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { SubmissionTimelineForm } from "@/app/tools/submission-timeline/components/SubmissionTimelineForm";
import { createSubmissionTimelineController } from "@/app/tools/submission-timeline/lib/controller";
import { annotatedSample } from "@/app/tools/submission-timeline/sample";
import { repeatedNotFoundAttempts } from "@/tests/tools/submission-timeline/fixtures/incomplete.fixture";

describe("panel interaction", () => {
  it("exposes load, inspect and reset controls for replacing the sample", () => {
    const html = renderToStaticMarkup(
      createElement(SubmissionTimelineForm, { onSubmit: () => {}, onReset: () => {}, loading: false })
    );
    expect(html).toContain("Load annotated sample");
    expect(html).toContain("Inspect submission timeline");
    expect(html).toContain("Reset");
    expect(html).toContain("Replace the sample by pasting your own JSON");
  });

  it("loads the sample, replaces it with other input, and drops the previous result", async () => {
    const controller = createSubmissionTimelineController();
    await controller.submit(annotatedSample.json);
    const loaded = controller.getState();
    expect(loaded.status).toBe("success");
    if (loaded.status === "success") expect(loaded.result.groups).toHaveLength(3);

    await controller.submit(JSON.stringify(repeatedNotFoundAttempts));
    const replaced = controller.getState();
    expect(replaced.status).toBe("success");
    if (replaced.status === "success") {
      expect(replaced.result.groups).toHaveLength(1);
      expect(replaced.result.timelines[0]?.incomplete).toBe(true);
    }

    controller.reset();
    expect(controller.getState()).toEqual({ status: "idle" });
  });
});
