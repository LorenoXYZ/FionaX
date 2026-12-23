import { describe, expect, it } from "vitest";
import { validateSubmissionTimelineInput } from "@/app/tools/submission-timeline/schema";
import { runSubmissionTimeline } from "@/app/tools/submission-timeline/lib/submissionTimeline";
import { createSubmissionTimelineController } from "@/app/tools/submission-timeline/lib/controller";
import { normalAttempts } from "@/tests/tools/submission-timeline/fixtures/normal.fixture";

describe("runSubmissionTimeline", () => {
  it("returns grouped timelines for the annotated sample", () => {
    const validated = validateSubmissionTimelineInput(JSON.stringify(normalAttempts));
    if (!validated.ok) throw new Error(validated.error.message);
    const result = runSubmissionTimeline(validated.input);
    expect(result.empty).toBe(false);
    expect(result.attempts).toHaveLength(10);
    expect(result.groups).toHaveLength(3);
  });

  it("treats a batch of only unrelated methods as an empty result", async () => {
    const controller = createSubmissionTimelineController();
    await controller.submit(
      JSON.stringify([{ method: "getHealth", status: "healthy", timestamp: "2026-03-01T12:00:00.000Z", network: "testnet" }])
    );
    expect(controller.getState().status).toBe("empty");
  });
});
