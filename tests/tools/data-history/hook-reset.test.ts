import { describe, expect, it } from "vitest";
import { createHistorySession } from "@/app/tools/data-history/lib/history-session";
import { SAMPLE_JSON } from "@/app/tools/data-history/lib/sample";
import { emptyRecordsDocument } from "./fixtures/boundary.fixture";

describe("history session reset", () => {
  it("loads a result, replaces it, and reset drops the old outcome", () => {
    const session = createHistorySession();
    const first = session.submit(SAMPLE_JSON);
    expect(first.status).toBe("success");
    if (first.status === "success") expect(first.result.steps).toHaveLength(5);

    const replaced = session.submit(JSON.stringify(emptyRecordsDocument));
    expect(replaced.status).toBe("success");
    if (replaced.status === "success") {
      expect(replaced.result.outcome).toBe("empty");
      expect(replaced.result.steps).toHaveLength(0);
    }

    const idle = session.reset();
    expect(idle.status).toBe("idle");
    expect(session.getState().status).toBe("idle");
  });

  it("does not keep a previous error after reset", () => {
    const session = createHistorySession();
    expect(session.submit("{").status).toBe("error");
    expect(session.reset().status).toBe("idle");
  });
});
