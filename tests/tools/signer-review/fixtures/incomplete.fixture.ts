import { SAMPLE_ACCOUNT_A, SAMPLE_KEY_ACTIVE, SAMPLE_KEY_UNUSED } from "@/app/tools/signer-review/sample";

export const incompleteWindow = {
  start: "2026-01-01T00:00:00.000Z",
  end: "2026-03-31T23:59:59.000Z"
};

export const incompleteDocument = {
  network: "testnet",
  signers: [
    { account: SAMPLE_ACCOUNT_A, key: SAMPLE_KEY_ACTIVE, type: "ed25519_public_key" },
    { account: SAMPLE_ACCOUNT_A, key: SAMPLE_KEY_UNUSED, type: "ed25519_public_key", weight: 1 }
  ],
  observations: [
    { account: SAMPLE_ACCOUNT_A, key: SAMPLE_KEY_ACTIVE, type: "ed25519_public_key" }
  ]
};

export const incompleteJson = JSON.stringify(incompleteDocument);

export const emptySignersDocument = {
  network: "testnet",
  coverage: { start: "2026-01-01T00:00:00Z", end: "2026-02-01T00:00:00Z" },
  signers: [],
  observations: []
};

export const emptySignersJson = JSON.stringify(emptySignersDocument);
