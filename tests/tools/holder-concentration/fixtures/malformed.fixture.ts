import { SAMPLE_HOLDER_A, SAMPLE_ISSUER } from "@/app/tools/holder-concentration/lib/sample";

export const malformedJson = "{not json";

export const missingIdentity = {
  records: []
};

export const badRowSnapshot = {
  network: "testnet",
  snapshotAt: "2026-12-01T00:00:00.000Z",
  asset: {
    asset_type: "credit_alphanum4",
    asset_code: "USD",
    asset_issuer: SAMPLE_ISSUER
  },
  records: [
    {
      account_id: SAMPLE_HOLDER_A,
      asset_type: "credit_alphanum4",
      asset_code: "USD",
      asset_issuer: SAMPLE_ISSUER,
      balance: 12.5
    }
  ]
};

export const nativeAssetSnapshot = {
  network: "testnet",
  snapshotAt: "2026-12-01",
  asset: { asset_type: "native" },
  records: []
};

export const secretSeed = "SAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABSU2";
