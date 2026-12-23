import { describe, expect, it } from "vitest";
import { idleState, reduceIssuerJournalState } from "@/app/tools/issuer-journal/lib/state";
import { runIssuerJournal } from "@/app/tools/issuer-journal/lib/issuerJournal";
import { validateIssuerJournalInput } from "@/app/tools/issuer-journal/schema";
import { sampleJson } from "@/app/tools/issuer-journal/lib/sample-journal";

describe("issuer journal reset", () => {
  it("clears success and error results back to idle", () => {
    const validated = validateIssuerJournalInput(sampleJson());
    expect(validated.ok).toBe(true);
    if (!validated.ok) return;
    const success = reduceIssuerJournalState(idleState, { type: "submit_success", result: runIssuerJournal(validated.input) });
    expect(success.status).toBe("success");
    expect(reduceIssuerJournalState(success, { type: "reset" })).toEqual({ status: "idle" });
    const failed = reduceIssuerJournalState(idleState, {
      type: "submit_error",
      error: { code: "invalid_input", message: "bad", fields: [{ field: "operations", message: "bad" }] }
    });
    expect(reduceIssuerJournalState(failed, { type: "reset" }).status).toBe("idle");
  });

  it("does not keep a previous result after a new submit starts", () => {
    const validated = validateIssuerJournalInput(sampleJson());
    if (!validated.ok) return;
    const success = reduceIssuerJournalState(idleState, { type: "submit_success", result: runIssuerJournal(validated.input) });
    expect(reduceIssuerJournalState(success, { type: "submit_start" })).toEqual({ status: "loading" });
  });
});
