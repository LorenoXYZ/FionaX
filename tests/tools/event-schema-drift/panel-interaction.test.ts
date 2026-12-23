import { describe, expect, it } from "vitest";
import { SAMPLE_JSON } from "@/app/tools/event-schema-drift/lib/sample";
import {
  createDriftSession,
  loadSampleSession,
  replaceSessionInput,
  resetSession,
  submitSession
} from "@/app/tools/event-schema-drift/lib/session";
import { emptyBothWindows } from "./fixtures/incomplete.fixture";
import { nestedReorderDocument } from "./fixtures/normal.fixture";

describe("panel interaction", () => {
  it("loads the annotated sample and shows the expected drift result", () => {
    const loaded = loadSampleSession(createDriftSession());
    expect(loaded.input).toBe(SAMPLE_JSON);
    expect(loaded.state.status).toBe("success");
    if (loaded.state.status !== "success") return;
    expect(loaded.state.result.outcome).toBe("drift");
  });

  it("replaces the sample with user input and does not keep the old result", () => {
    const loaded = loadSampleSession(createDriftSession());
    const replaced = submitSession(replaceSessionInput(loaded, JSON.stringify(nestedReorderDocument)));
    expect(replaced.input).toBe(JSON.stringify(nestedReorderDocument));
    expect(replaced.state.status).toBe("success");
    if (replaced.state.status !== "success") return;
    expect(replaced.state.result.outcome).toBe("stable");
    expect(replaced.state.result.families[0]?.family).toBe("config");
  });

  it("can submit an empty-result paste after a previous success", () => {
    const loaded = loadSampleSession(createDriftSession());
    const emptied = submitSession(replaceSessionInput(loaded, JSON.stringify(emptyBothWindows)));
    expect(emptied.state.status).toBe("success");
    if (emptied.state.status !== "success") return;
    expect(emptied.state.result.outcome).toBe("empty");
  });

  it("reset clears input and previous results", () => {
    const loaded = loadSampleSession(createDriftSession());
    const cleared = resetSession();
    expect(cleared.input).toBe("");
    expect(cleared.state).toEqual({ status: "idle" });
    expect(loaded.state.status).toBe("success");
  });
});
