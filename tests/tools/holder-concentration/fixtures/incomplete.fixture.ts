import { SAMPLE_HOLDER_A, SAMPLE_HOLDER_B, SAMPLE_ISSUER } from "@/app/tools/holder-concentration/lib/sample";

export const incompleteHorizonPage = {
  network: "testnet",
  snapshotAt: "2026-12-06T00:00:00.000Z",
  asset: {
    asset_type: "credit_alphanum4",
    asset_code: "USD",
    asset_issuer: SAMPLE_ISSUER
  },
  _embedded: {
    records: [
      {
        account_id: SAMPLE_HOLDER_A,
        asset_type: "credit_alphanum4",
        asset_code: "USD",
        asset_issuer: SAMPLE_ISSUER,
        balance: "8.0000000"
      },
      {
        account_id: SAMPLE_HOLDER_B,
        asset_type: "credit_alphanum4",
        asset_code: "USD",
        asset_issuer: SAMPLE_ISSUER,
        balance: "2.0000000"
      }
    ]
  },
  _links: {
    next: { href: "https://horizon-testnet.stellar.org/accounts?cursor=page-2" }
  }
};

export const incompleteFlagSnapshot = {
  network: "testnet",
  snapshotAt: "2026-12-06",
  complete: false,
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
      balance: "1.0000000"
    }
  ]
};
