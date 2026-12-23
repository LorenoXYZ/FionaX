import {
  SAMPLE_HOLDER_A,
  SAMPLE_HOLDER_B,
  SAMPLE_HOLDER_C,
  SAMPLE_ISSUER
} from "@/app/tools/holder-concentration/lib/sample";

export const LONG_CODE_ISSUER = SAMPLE_ISSUER;

export const tieSnapshot = {
  network: "mainnet",
  snapshotAt: "2026-12-02",
  asset: {
    type: "credit_alphanum12",
    code: "LONGUSD",
    issuer: LONG_CODE_ISSUER
  },
  complete: true,
  records: [
    {
      account_id: SAMPLE_HOLDER_C,
      asset_type: "credit_alphanum12",
      asset_code: "LONGUSD",
      asset_issuer: LONG_CODE_ISSUER,
      balance: "10.0000000"
    },
    {
      account_id: SAMPLE_HOLDER_B,
      asset_type: "credit_alphanum12",
      asset_code: "LONGUSD",
      asset_issuer: LONG_CODE_ISSUER,
      balance: "10.0000000"
    },
    {
      account_id: SAMPLE_HOLDER_A,
      asset_type: "credit_alphanum12",
      asset_code: "LONGUSD",
      asset_issuer: LONG_CODE_ISSUER,
      balance: "0.0000001"
    }
  ]
};

export const zeroSupplySnapshot = {
  network: "futurenet",
  snapshotAt: "2026-12-03T12:00:00Z",
  asset: {
    asset_type: "credit_alphanum4",
    asset_code: "USD",
    asset_issuer: SAMPLE_ISSUER
  },
  complete: true,
  records: [
    {
      account_id: SAMPLE_HOLDER_A,
      asset_type: "credit_alphanum4",
      asset_code: "USD",
      asset_issuer: SAMPLE_ISSUER,
      balance: "0.0000000"
    },
    {
      account_id: SAMPLE_HOLDER_B,
      asset_type: "credit_alphanum4",
      asset_code: "USD",
      asset_issuer: SAMPLE_ISSUER,
      balance: "0"
    }
  ]
};

export const duplicateSnapshot = {
  network: "testnet",
  snapshotAt: "2026-12-04T00:00:00.000Z",
  asset: {
    asset_type: "credit_alphanum4",
    asset_code: "USD",
    asset_issuer: SAMPLE_ISSUER
  },
  complete: true,
  records: [
    {
      account_id: SAMPLE_HOLDER_A,
      asset_type: "credit_alphanum4",
      asset_code: "USD",
      asset_issuer: SAMPLE_ISSUER,
      balance: "5.0000000"
    },
    {
      account_id: SAMPLE_HOLDER_A,
      asset_type: "credit_alphanum4",
      asset_code: "USD",
      asset_issuer: SAMPLE_ISSUER,
      balance: "9.0000000"
    },
    {
      account_id: SAMPLE_HOLDER_B,
      asset_type: "credit_alphanum4",
      asset_code: "USD",
      asset_issuer: SAMPLE_ISSUER,
      balance: "5.0000000"
    }
  ]
};

export const maxAmountSnapshot = {
  network: "testnet",
  snapshotAt: "2026-12-05",
  asset: {
    asset_type: "credit_alphanum4",
    asset_code: "USD",
    asset_issuer: SAMPLE_ISSUER
  },
  complete: true,
  records: [
    {
      account_id: SAMPLE_HOLDER_A,
      asset_type: "credit_alphanum4",
      asset_code: "USD",
      asset_issuer: SAMPLE_ISSUER,
      balance: "922337203685.4775807"
    }
  ]
};
