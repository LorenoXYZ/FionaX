import { describe, expect, it } from "vitest";
import {
  applySubmit,
  idleSession,
  loadSample,
  resetSession,
  withDraft
} from "@/app/tools/contract-frequency/lib/session";
import { SAMPLE_INPUT } from "@/app/tools/contract-frequency/lib/sample";
import { emptyExport } from "./fixtures/boundary.fixture";
import { notJson } from "./fixtures/malformed.fixture";

describe("explorer session reset", () => {
  it("loads the sample, replaces it, and clears previous results on reset", () => {
    const loaded = loadSample();
    expect(loaded.state.status).toBe("success");
    expect(loaded.draft).toBe(SAMPLE_INPUT);

    const replaced = applySubmit(withDraft(loaded, emptyExport), emptyExport);
    expect(replaced.state.status).toBe("success");
    if (replaced.state.status === "success") {
      expect(replaced.state.result.empty).toBe(true);
      expect(replaced.state.result.counts.rows).toHaveLength(0);
    }

    const failed = applySubmit(replaced, notJson);
    expect(failed.state.status).toBe("error");

    const cleared = resetSession();
    expect(cleared).toEqual(idleSession());
    expect(cleared.draft).toBe("");
    expect(cleared.state).toEqual({ status: "idle" });
  });
});
