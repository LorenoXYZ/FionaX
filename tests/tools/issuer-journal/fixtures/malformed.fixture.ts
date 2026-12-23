import { holderA, issuer } from "@/tests/tools/issuer-journal/fixtures/normal.fixture";

export const invalidJson = "{not json";
export const secretSeed = "SAAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQC5MY";
export const secretEnvelope = JSON.stringify({
  asset_code: "USD",
  asset_issuer: issuer,
  operations: [{ id: "1", type: "payment", memo: secretSeed }]
});
export const negativeAmountRow = {
  id: "5001",
  type: "payment",
  transaction_successful: true,
  from: issuer,
  to: holderA,
  amount: "-1.0000000",
  asset_type: "credit_alphanum4",
  asset_code: "USD",
  asset_issuer: issuer
};
export const badAccountRow = {
  id: "5002",
  type: "payment",
  transaction_successful: true,
  from: "not-an-account",
  to: holderA,
  amount: "1.0000000",
  asset_type: "credit_alphanum4",
  asset_code: "USD",
  asset_issuer: issuer
};
export const nativeEnvelope = {
  asset_type: "native",
  asset_code: "XLM",
  asset_issuer: issuer,
  operations: [{ id: "1", type: "payment" }]
};
