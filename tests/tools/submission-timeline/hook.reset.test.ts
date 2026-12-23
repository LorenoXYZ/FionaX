import { describe, expect, it } from "vitest";
import { createSubmissionTimelineController } from "@/app/tools/submission-timeline/lib/controller";
import { useSubmissionTimeline } from "@/app/tools/submission-timeline/hooks/useSubmissionTimeline";
import { annotatedSample } from "@/app/tools/submission-timeline/sample";
import { malformedHashAttempt } from "@/tests/tools/submission-timeline/fixtures/malformed.fixture";

describe("hook reset", () => {
  it("exports a resettable hook state machine", () => {
    expect(typeof useSubmissionTimeline).toBe("function");
  });

  it("clears success, error and in-flight work without retaining old results", async () => {
    const controller = createSubmissionTimelineController();
    await controller.submit(annotatedSample.json);
    expect(controller.getState().status).toBe("success");

    controller.reset();
    expect(controller.getState()).toEqual({ status: "idle" });

    await controller.submit(JSON.stringify([malformedHashAttempt]));
    expect(controller.getState().status).toBe("error");
    controller.reset();
    expect(controller.getState()).toEqual({ status: "idle" });

    const pending = controller.submit(annotatedSample.json);
    controller.reset();
    await pending;
    expect(controller.getState()).toEqual({ status: "idle" });
  });
});
