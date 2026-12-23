import {
  SAMPLE_HOLDER_A,
  SAMPLE_HOLDER_B,
  SAMPLE_HOLDER_C,
  SAMPLE_HOLDER_D,
  SAMPLE_HOLDER_E,
  SAMPLE_ISSUER,
  SAMPLE_OTHER_ISSUER,
  SAMPLE_SNAPSHOT
} from "@/app/tools/holder-concentration/lib/sample";

export const normalSnapshot = SAMPLE_SNAPSHOT;

export const normalJson = JSON.stringify(normalSnapshot);

export const normalExpected = {
  holderCount: 4,
  observedTotal: 1_000_000_000n,
  top1Account: SAMPLE_HOLDER_A,
  top1Share: "40.0000%",
  top2Cumulative: "70.0000%",
  excludedAccount: SAMPLE_HOLDER_E,
  issuer: SAMPLE_ISSUER,
  otherIssuer: SAMPLE_OTHER_ISSUER,
  rankedAccounts: [SAMPLE_HOLDER_A, SAMPLE_HOLDER_B, SAMPLE_HOLDER_C, SAMPLE_HOLDER_D]
};
