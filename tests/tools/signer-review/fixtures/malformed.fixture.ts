import { SAMPLE_ACCOUNT_A, SAMPLE_KEY_ACTIVE } from "@/app/tools/signer-review/sample";

export const malformedJson = "{not-json";

export const malformedRowDocument = {
  network: "testnet",
  coverage: { start: "2026-01-01T00:00:00Z", end: "2026-02-01T00:00:00Z" },
  signers: [
    { account: SAMPLE_ACCOUNT_A, key: "not-a-key", type: "ed25519_public_key", weight: 1 },
    { account: "GINVALID", key: SAMPLE_KEY_ACTIVE, type: "ed25519_public_key", weight: 1.5 }
  ],
  observations: [{ account: SAMPLE_ACCOUNT_A, key: SAMPLE_KEY_ACTIVE, type: "ledger_entry", observed_at: "yesterday" }]
};

export const malformedRowJson = JSON.stringify(malformedRowDocument);

export const unsupportedRootJson = "[]";
