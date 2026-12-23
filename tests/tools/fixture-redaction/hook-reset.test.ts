import { expect, it } from "vitest";
import { fixtureReducer } from "@/app/tools/fixture-redaction/hooks/fixture-state";
import { runFixtureRedaction } from "@/app/tools/fixture-redaction/lib/fixtureRedaction";
import { normal, normalPaths } from "./fixtures/normal.fixture";
it("clears a completed preview and its exported document on reset or source edit", () => {
  const preview = runFixtureRedaction(normal, normalPaths);
  if (!preview.ok) throw Error(preview.error.message);
  const success = fixtureReducer({ status: "idle" }, { type: "success", result: preview.result });
  expect(success.status).toBe("success");
  const afterEdit = fixtureReducer(success, { type: "reset" });
  expect(afterEdit).toEqual({ status: "idle" });
  expect(afterEdit).not.toHaveProperty("result");
});
