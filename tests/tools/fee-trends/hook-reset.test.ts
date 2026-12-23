import { describe, expect, it } from "vitest";
import { createFeeTrendsSession } from "@/app/tools/fee-trends/hooks/fee-trends-session";
import { incompleteJson } from "./fixtures/incomplete.fixture";
import { normalJson } from "./fixtures/normal.fixture";

describe("fee trends session reset", () => {
  it("clears a successful result and does not reuse it", () => {
    const session = createFeeTrendsSession();
    const first = session.submit(normalJson);
    expect(first.status).toBe("success");
    if (first.status === "success") {
      expect(first.result.samples).toHaveLength(2);
    }
    const idle = session.reset();
    expect(idle.status).toBe("idle");
    expect(session.getState().status).toBe("idle");
    const second = session.submit(incompleteJson);
    expect(second.status).toBe("success");
    if (second.status === "success") {
      expect(second.result.outcome).toBe("incomplete");
      expect(second.result.samples[0]?.lastLedger).toBe("3000");
      expect(second.result.samples[0]?.lastLedger).not.toBe("1000");
    }
  });

  it("reset after an error returns idle without the previous error", () => {
    const session = createFeeTrendsSession();
    const failed = session.submit("{");
    expect(failed.status).toBe("error");
    session.reset();
    expect(session.getState()).toEqual({ status: "idle" });
  });
});
