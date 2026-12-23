import { describe, expect, it } from "vitest";
import { validateSubmissionTimelineInput } from "@/app/tools/submission-timeline/schema";
import { runSubmissionTimeline } from "@/app/tools/submission-timeline/lib/submissionTimeline";
import { HASH_CONFLICT, HASH_DUPLICATE, HASH_PENDING, normalAttempts } from "@/tests/tools/submission-timeline/fixtures/normal.fixture";
import { duplicateThenSuccessAttempts, repeatedNotFoundAttempts } from "@/tests/tools/submission-timeline/fixtures/incomplete.fixture";

function run(raw: unknown) {
  const validated = validateSubmissionTimelineInput(JSON.stringify(raw));
  if (!validated.ok) throw new Error(validated.error.message);
  return runSubmissionTimeline(validated.input);
}

describe("status timeline", () => {
  it("measures elapsed time for a duplicate submission followed by success", () => {
    const result = run(duplicateThenSuccessAttempts);
    const timeline = result.timelines[0];
    expect(timeline?.hash).toBe(HASH_DUPLICATE);
    expect(timeline?.duplicateCount).toBe(1);
    expect(timeline?.terminalStatus).toBe("SUCCESS");
    expect(timeline?.elapsedMs).toBe(8000n);
    expect(timeline?.incomplete).toBe(false);
  });

  it("keeps repeated not-found responses incomplete without a terminal result", () => {
    const result = run(repeatedNotFoundAttempts);
    const timeline = result.timelines[0];
    expect(timeline?.hash).toBe(HASH_PENDING);
    expect(timeline?.notFoundCount).toBe(2);
    expect(timeline?.terminalStatus).toBeUndefined();
    expect(timeline?.elapsedMs).toBeUndefined();
    expect(timeline?.incomplete).toBe(true);
    expect(result.incomplete).toBe(true);
  });

  it("surfaces contradictory SUCCESS and FAILED evidence from the annotated sample", () => {
    const result = run(normalAttempts);
    expect(result.groups).toHaveLength(3);
    const success = result.timelines.find((timeline) => timeline.hash === HASH_DUPLICATE);
    const pending = result.timelines.find((timeline) => timeline.hash === HASH_PENDING);
    const conflict = result.timelines.find((timeline) => timeline.hash === HASH_CONFLICT);
    expect(success?.elapsedMs).toBe(8000n);
    expect(pending?.incomplete).toBe(true);
    expect(conflict?.contradictions.some((item) => item.kind === "terminal_conflict")).toBe(true);
    expect(conflict?.firstTerminal?.status).toBe("SUCCESS");
    expect(result.contradictionCount).toBeGreaterThan(0);
    expect(result.exclusions).toHaveLength(1);
  });
});
