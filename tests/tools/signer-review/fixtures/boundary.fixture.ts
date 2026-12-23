import { SAMPLE_ACCOUNT_A, SAMPLE_KEY_ACTIVE, SAMPLE_KEY_SHARED } from "@/app/tools/signer-review/sample";

export const boundaryWindow = {
  start: "2026-01-01T00:00:00.000Z",
  end: "2026-01-01T00:00:00.000Z"
};

export const boundaryDocument = {
  network: "mainnet",
  coverage: {
    start: "2025-12-31T00:00:00.000Z",
    end: "2026-01-02T00:00:00.000Z"
  },
  signers: [
    { account: SAMPLE_ACCOUNT_A, key: SAMPLE_KEY_ACTIVE, type: "ed25519_public_key", weight: 0 },
    { account: SAMPLE_ACCOUNT_A, key: SAMPLE_KEY_SHARED, type: "ed25519_public_key", weight: 255 }
  ],
  observations: [
    {
      id: "at-bound",
      account: SAMPLE_ACCOUNT_A,
      key: SAMPLE_KEY_ACTIVE,
      type: "ed25519_public_key",
      observed_at: "2026-01-01T00:00:00.000Z"
    },
    {
      id: "before-bound",
      account: SAMPLE_ACCOUNT_A,
      key: SAMPLE_KEY_SHARED,
      type: "ed25519_public_key",
      observed_at: "2025-12-31T23:59:59.999Z"
    }
  ]
};

export const boundaryJson = JSON.stringify(boundaryDocument);
