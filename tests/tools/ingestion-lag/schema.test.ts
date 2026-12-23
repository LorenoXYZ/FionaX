import { describe, expect, it } from "vitest";
import { validateIngestionLagInput as validate, MAX_CHARACTERS, MAX_ROWS } from "@/app/tools/ingestion-lag/schema";
import { normalFixture } from "./fixtures/normal.fixture";
import { malformedFixture } from "./fixtures/malformed.fixture";

describe("input schema", () => {
  it("accepts the sample and preserves exact ledger integers", () => {
    const parsed = validate(normalFixture);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) expect(parsed.input.horizon[0].ledger).toBe(100n);
  });
  it("reports a row and field for an impossible timestamp", () => {
    const parsed = validate(malformedFixture);
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) expect(parsed.error.message).toContain("horizon[1].observed_at");
  });
  it("rejects unsafe numeric ledgers and missing fields", () => {
    const input = JSON.parse(normalFixture);
    input.horizon[0].history_latest_ledger = 9007199254740992;
    const parsed = validate(JSON.stringify(input));
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) expect(parsed.error.message).toContain("horizon[1].history_latest_ledger");
    input.horizon[0].history_latest_ledger = "100";
    delete input.tip[0].network;
    const missing = validate(JSON.stringify(input));
    expect(missing.ok).toBe(false);
    if (!missing.ok) expect(missing.error.message).toContain("tip[1].network");
  });
  it("bounds input before parsing and rejects keys", () => {
    expect(validate("x".repeat(MAX_CHARACTERS + 1))).toMatchObject({ ok: false, error: { code: "too_large" } });
    expect(validate('{"secret_key":"placeholder"}')).toMatchObject({ ok: false, error: { code: "invalid_input" } });
    expect(validate('{"\\u0073ecret_key":"placeholder"}')).toMatchObject({ ok: false, error: { code: "invalid_input" } });
    const input = JSON.parse(normalFixture);
    input.horizon = Array.from({ length: MAX_ROWS + 1 }, () => input.horizon[0]);
    expect(validate(JSON.stringify(input)).ok).toBe(false);
  });
  it("requires a UTC timestamp and valid limits", () => {
    const input = JSON.parse(normalFixture);
    input.horizon[0].observed_at = "2026-01-01T03:00:00+03:00";
    expect(validate(JSON.stringify(input)).ok).toBe(false);
    input.horizon[0].observed_at = "2026-01-01T00:00:00Z";
    input.tolerance_seconds = -1;
    expect(validate(JSON.stringify(input)).ok).toBe(false);
  });
});
