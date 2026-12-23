import type { SelectedAsset } from "@/app/tools/issuer-journal/types";

export const SAMPLE_ISSUER = "GCATS5YOVB6ROX2WUNKGNQ2MP3GMXDMKSG2O4N5CLX3A6W4PZGZZI55U";
export const SAMPLE_OTHER_ISSUER = "GDWUSKGGFDI4FRXK5EBTRECZSVQSSWJHHJOGH6JWG3AUMFFMQ435DIAG";
export const SAMPLE_HOLDER_A = "GDFJHLAXAUMHA4OWPOB4P7YO72AQR2HMIUYFOXLXE2DZGM633K7HZDQP";
export const SAMPLE_HOLDER_B = "GBXHUHG5FGYLPD6RHL2MKWMP572O6KUXCZXDZJXS4T57ZTMAKBN7DWXN";

export const SAMPLE_ASSET: SelectedAsset = {
  type: "credit_alphanum4",
  code: "USD",
  issuer: SAMPLE_ISSUER
};

export const SAMPLE_EXPECTED = {
  grossIssues: "100.0000000",
  redemptions: "10.0000000",
  netMovement: "90.0000000",
  peerVolume: "28.0000000",
  classified: 4,
  excluded: 2
};

const usd = {
  asset_type: "credit_alphanum4",
  asset_code: "USD",
  asset_issuer: SAMPLE_ISSUER
};

export const SAMPLE_OPERATIONS = [
  {
    id: "1001",
    type: "payment",
    transaction_successful: true,
    from: SAMPLE_ISSUER,
    to: SAMPLE_HOLDER_A,
    amount: "100.0000000",
    created_at: "2024-01-02T00:00:00Z",
    ...usd,
    annotation: "Issuer pays a holder: counts as a gross issue."
  },
  {
    id: "1002",
    type: "payment",
    transaction_successful: true,
    from: SAMPLE_HOLDER_A,
    to: SAMPLE_HOLDER_B,
    amount: "25.0000000",
    created_at: "2024-01-03T00:00:00Z",
    ...usd,
    annotation: "Peer transfer between holders: does not change net movement."
  },
  {
    id: "1003",
    type: "payment",
    transaction_successful: true,
    from: SAMPLE_HOLDER_B,
    to: SAMPLE_ISSUER,
    amount: "10.0000000",
    created_at: "2024-01-04T00:00:00Z",
    ...usd,
    annotation: "Holder returns units to the issuer: counts as a redemption."
  },
  {
    id: "1004",
    type: "payment",
    transaction_successful: false,
    from: SAMPLE_ISSUER,
    to: SAMPLE_HOLDER_A,
    amount: "5.0000000",
    created_at: "2024-01-05T00:00:00Z",
    ...usd,
    annotation: "Failed payment: listed as an exclusion, omitted from totals."
  },
  {
    id: "1005",
    type: "payment",
    transaction_successful: true,
    from: SAMPLE_OTHER_ISSUER,
    to: SAMPLE_HOLDER_A,
    amount: "7.0000000",
    created_at: "2024-01-06T00:00:00Z",
    asset_type: "credit_alphanum4",
    asset_code: "USD",
    asset_issuer: SAMPLE_OTHER_ISSUER,
    annotation: "Same code, different issuer: mixed-issuer exclusion."
  },
  {
    id: "1006",
    type: "payment",
    transaction_successful: true,
    from: SAMPLE_HOLDER_B,
    to: SAMPLE_HOLDER_A,
    amount: "3.0000000",
    created_at: "2024-01-07T00:00:00Z",
    ...usd,
    annotation: "Second peer transfer: still not an issue or redemption."
  }
];

export const SAMPLE_ENVELOPE = {
  network: "testnet",
  asset_type: "credit_alphanum4",
  asset_code: "USD",
  asset_issuer: SAMPLE_ISSUER,
  annotation: "Annotated sample. Expected gross issues 100.0000000, redemptions 10.0000000, cumulative net movement 90.0000000. Net movement is not total supply.",
  expected: SAMPLE_EXPECTED,
  operations: SAMPLE_OPERATIONS
};

export function sampleJson(): string {
  return JSON.stringify(SAMPLE_ENVELOPE, null, 2);
}
