import { describe, expect, it, vi } from "vitest";
import { validateFixtureInput } from "@/app/tools/fixture-redaction/schema";
import { createMaskingMap } from "@/app/tools/fixture-redaction/lib/masking-map";
import { sampleAccount, sampleInput, samplePaths, sampleExpected } from "@/app/tools/fixture-redaction/lib/sample";
import { normal, normalPaths } from "./fixtures/normal.fixture";
import { boundary } from "./fixtures/boundary.fixture";
import { incomplete, missingPath } from "./fixtures/incomplete.fixture";
function run(raw: string, paths = "") { const parsed = validateFixtureInput(raw, paths); if (!parsed.ok) throw Error(parsed.error.message); return createMaskingMap(parsed.input); }
describe("masking map", () => {
  it("exports only the transformed document and exact expected findings", () => {
    const result = run(normal, normalPaths);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(JSON.parse(result.result.output)).toEqual({ account_id: "ACCOUNT_1", records: [{ account: "ACCOUNT_1", memo: "[MEMO REDACTED]" }], "note/for~review": "[REDACTED]", asset_issuer: sampleAccount });
    expect(result.result.count).toBe(4);
  });
  it("preserves large integer lexemes and network identity", () => {
    const result = run(boundary);
    expect(result.ok).toBe(true);
    if (result.ok) { expect(result.result.output).toContain('"ledger": 9007199254740993'); expect(result.result.output).toContain('"network": "TESTNET"'); }
  });
  it("matches the annotated sample", () => {
    const result = run(sampleInput, samplePaths);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.result.output).toContain(`"account_id": "${sampleExpected.account}"`);
    expect(result.result.output).toContain(`"memo": "${sampleExpected.memo}"`);
    expect(result.result.output).toContain(`"note/for~review": "${sampleExpected.selected}"`);
    expect(result.result.output).toContain(`"ledger": ${sampleExpected.ledger}`);
  });
  it("runs the sample without network access", () => {
    const fetch = vi.fn(() => { throw Error("network disabled"); });
    vi.stubGlobal("fetch", fetch);
    try { expect(run(sampleInput, samplePaths).ok).toBe(true); expect(fetch).not.toHaveBeenCalled(); }
    finally { vi.unstubAllGlobals(); }
  });
  it("distinguishes missing evidence from an empty result", () => {
    expect(run(incomplete, missingPath)).toMatchObject({ ok: false, error: { code: "incomplete_evidence" } });
    expect(run('{"ledger":42}')).toMatchObject({ ok: false, error: { code: "empty_result" } });
  });
  it("rejects requests to mask preserved identities", () => {
    expect(run(boundary, "/asset_issuer")).toMatchObject({ ok: false, error: { code: "invalid_input" } });
  });
});
