import { describe, expect, it } from "vitest";
import { validateIssuerJournalInput } from "@/app/tools/issuer-journal/schema";
import { MAX_CHARACTERS } from "@/app/tools/issuer-journal/lib/input-bounds";
import { issuer, normalJson, selectedAsset } from "@/tests/tools/issuer-journal/fixtures/normal.fixture";
import { hundredAndOneRows, hundredRows } from "@/tests/tools/issuer-journal/fixtures/boundary.fixture";
import { invalidJson, nativeEnvelope, secretEnvelope, secretSeed } from "@/tests/tools/issuer-journal/fixtures/malformed.fixture";

describe("validateIssuerJournalInput", () => {
  it("accepts the sample envelope and a Horizon page with form fields", () => {
    expect(validateIssuerJournalInput(normalJson)).toMatchObject({ ok: true, input: { source: "envelope", asset: selectedAsset, network: "testnet" } });
    const page = JSON.stringify({ _embedded: { records: JSON.parse(normalJson).operations } });
    expect(validateIssuerJournalInput(page, { assetCode: "USD", assetIssuer: issuer, assetType: "credit_alphanum4", network: "testnet" })).toMatchObject({
      ok: true,
      input: { source: "horizon_page" }
    });
  });

  it("rejects empty, malformed, oversized and native input with field references", () => {
    expect(validateIssuerJournalInput("  ")).toMatchObject({ ok: false, error: { code: "invalid_input", fields: [{ field: "operations" }] } });
    expect(validateIssuerJournalInput(invalidJson)).toMatchObject({ ok: false, error: { code: "malformed_data" } });
    expect(validateIssuerJournalInput("x".repeat(MAX_CHARACTERS + 1))).toMatchObject({ ok: false, error: { code: "too_large" } });
    expect(validateIssuerJournalInput(JSON.stringify({ asset_code: "USD", asset_issuer: issuer, operations: hundredAndOneRows }))).toMatchObject({
      ok: false,
      error: { code: "too_large" }
    });
    expect(validateIssuerJournalInput(JSON.stringify({ asset_code: "USD", asset_issuer: issuer, operations: hundredRows })).ok).toBe(true);
    expect(validateIssuerJournalInput(JSON.stringify(nativeEnvelope))).toMatchObject({ ok: false, error: { code: "unsupported_variant" } });
  });

  it("rejects secret seeds before parsing", () => {
    expect(validateIssuerJournalInput(secretEnvelope)).toMatchObject({ ok: false, error: { code: "secret_rejected" } });
    expect(validateIssuerJournalInput(normalJson, { assetIssuer: secretSeed })).toMatchObject({ ok: false, error: { code: "secret_rejected" } });
  });
});
