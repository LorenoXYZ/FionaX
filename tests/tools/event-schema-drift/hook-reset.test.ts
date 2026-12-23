import { describe, expect, it } from "vitest";
import { errorFor } from "@/app/tools/event-schema-drift/lib/eventSchemaDrift.errors";
import { runEventSchemaDrift } from "@/app/tools/event-schema-drift/lib/eventSchemaDrift";
import { createDriftSession, loadSampleSession, resetSession, submitSession } from "@/app/tools/event-schema-drift/lib/session";
import { panelSection, reduceDriftState, resultRetained } from "@/app/tools/event-schema-drift/lib/state";
import { notJson } from "./fixtures/malformed.fixture";
import { normalJson } from "./fixtures/normal.fixture";

describe("hook reset", () => {
  it("moves through idle, loading, success, and error", () => {
    const idle = { status: "idle" } as const;
    const loading = reduceDriftState(idle, { type: "submit" });
    const success = reduceDriftState(loading, { type: "succeed", result: runEventSchemaDrift(normalJson()) });
    const failure = reduceDriftState(loading, { type: "fail", error: errorFor("malformed_data") });
    expect(panelSection(idle)).toBe("idle");
    expect(panelSection(loading)).toBe("loading");
    expect(panelSection(success)).toBe("success");
    expect(panelSection(failure)).toBe("error");
  });

  it("reset returns to idle and drops retained results", () => {
    const success = reduceDriftState(
      { status: "loading" },
      { type: "succeed", result: runEventSchemaDrift(normalJson()) }
    );
    const afterError = reduceDriftState({ status: "loading" }, { type: "fail", error: errorFor("invalid_input") });
    expect(resultRetained(success)).toBe(true);
    expect(reduceDriftState(success, { type: "reset" })).toEqual({ status: "idle" });
    expect(reduceDriftState(afterError, { type: "reset" })).toEqual({ status: "idle" });
    expect(resultRetained(reduceDriftState(success, { type: "reset" }))).toBe(false);
  });

  it("session reset after a failed submit does not keep the error", () => {
    const failed = submitSession({ input: notJson, state: { status: "idle" } });
    expect(failed.state.status).toBe("error");
    const cleared = resetSession();
    expect(cleared.state.status).toBe("idle");
    expect(cleared.input).toBe("");
    const sample = loadSampleSession(createDriftSession());
    expect(resetSession().state.status).toBe("idle");
    expect(sample.state.status).toBe("success");
  });
});
