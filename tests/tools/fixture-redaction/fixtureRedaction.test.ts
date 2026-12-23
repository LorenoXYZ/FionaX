import { expect, it } from "vitest";
import { runFixtureRedaction } from "@/app/tools/fixture-redaction/lib/fixtureRedaction";
import { normal, normalPaths } from "./fixtures/normal.fixture";
it("runs validation and masking together", () => {
  expect(runFixtureRedaction(normal, normalPaths)).toMatchObject({ ok: true, result: { count: 4 } });
  expect(runFixtureRedaction("{bad", "")).toMatchObject({ ok: false, error: { code: "invalid_input" } });
});
