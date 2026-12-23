import {
  SAMPLE_ASSET,
  SAMPLE_ENVELOPE,
  SAMPLE_EXPECTED,
  SAMPLE_HOLDER_A,
  SAMPLE_HOLDER_B,
  SAMPLE_ISSUER,
  SAMPLE_OPERATIONS,
  SAMPLE_OTHER_ISSUER
} from "@/app/tools/issuer-journal/lib/sample-journal";

export const issuer = SAMPLE_ISSUER;
export const otherIssuer = SAMPLE_OTHER_ISSUER;
export const holderA = SAMPLE_HOLDER_A;
export const holderB = SAMPLE_HOLDER_B;
export const selectedAsset = SAMPLE_ASSET;
export const expectedSample = SAMPLE_EXPECTED;
export const normalEnvelope = SAMPLE_ENVELOPE;
export const normalOperations = SAMPLE_OPERATIONS;
export const normalJson = JSON.stringify(SAMPLE_ENVELOPE);

export function payment(overrides: Record<string, unknown> = {}) {
  return {
    id: "2001",
    type: "payment",
    transaction_successful: true,
    from: issuer,
    to: holderA,
    amount: "1.0000000",
    asset_type: "credit_alphanum4",
    asset_code: "USD",
    asset_issuer: issuer,
    ...overrides
  };
}
