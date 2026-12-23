import { expect, it } from "vitest";
import { initialState, transition } from "@/app/tools/ingestion-lag/lib/state";
import { validateIngestionLagInput } from "@/app/tools/ingestion-lag/schema";
import { runIngestionLag } from "@/app/tools/ingestion-lag/lib/ingestionLag";
import { sampleInput } from "@/app/tools/ingestion-lag/lib/sample";

it("clears findings on edit, new sample and reset", () => {
  const parsed = validateIngestionLagInput(sampleInput);
  if (!parsed.ok) throw new Error(parsed.error.message);
  const success = transition(transition(initialState, { type: "edit", raw: sampleInput }), { type: "success", result: runIngestionLag(parsed.input) });
  expect(success.result?.pairs).toHaveLength(4);
  const replaced = transition(success, { type: "edit", raw: "{}" });
  expect(replaced).toEqual({ status: "idle", raw: "{}" });
  expect(transition(success, { type: "reset" })).toEqual(initialState);
});
