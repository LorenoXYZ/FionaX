import { describe, expect, it } from "vitest";
import { validateFixtureInput } from "@/app/tools/fixture-redaction/schema";
import { malformed, seedLike } from "./fixtures/malformed.fixture";
import { boundary } from "./fixtures/boundary.fixture";
describe("fixture validation", () => {
  it("rejects malformed JSON, non-object roots and oversized input", () => {
    expect(validateFixtureInput(malformed, "").ok).toBe(false);
    expect(validateFixtureInput("[]", "").ok).toBe(false);
    expect(validateFixtureInput(JSON.stringify({ text: "a".repeat(100_001) }), "").ok).toBe(false);
  });
  it("blocks secret field names and Stellar seeds before preview", () => {
    expect(validateFixtureInput('{"secret_key":"synthetic"}', "").ok).toBe(false);
    expect(validateFixtureInput('{"secretKey":"synthetic"}', "").ok).toBe(false);
    expect(validateFixtureInput(JSON.stringify({ memo: seedLike }), "").ok).toBe(false);
  });
  it("bounds depth and arrays and validates path rows", () => {
    expect(validateFixtureInput(JSON.stringify({ rows: Array(501).fill(0) }), "").ok).toBe(false);
    expect(validateFixtureInput("{}", "not/a/pointer")).toMatchObject({ ok: false, error: { field: "Additional fields, row 1" } });
    expect(validateFixtureInput(boundary, "").ok).toBe(true);
  });
});
