import { holderA, issuer, payment } from "@/tests/tools/issuer-journal/fixtures/normal.fixture";

export const missingSuccessRow = {
  id: "6001",
  type: "payment",
  from: issuer,
  to: holderA,
  amount: "4.0000000",
  asset_type: "credit_alphanum4",
  asset_code: "USD",
  asset_issuer: issuer
};

export const missingFromRow = {
  id: "6002",
  type: "payment",
  transaction_successful: true,
  to: holderA,
  amount: "4.0000000",
  asset_type: "credit_alphanum4",
  asset_code: "USD",
  asset_issuer: issuer
};

export const missingAmountRow = {
  id: "6003",
  type: "payment",
  transaction_successful: true,
  from: issuer,
  to: holderA,
  asset_type: "credit_alphanum4",
  asset_code: "USD",
  asset_issuer: issuer
};

export const incompleteEnvelope = {
  network: "testnet",
  asset_type: "credit_alphanum4",
  asset_code: "USD",
  asset_issuer: issuer,
  operations: [payment({ id: "6000", amount: "8.0000000" }), missingSuccessRow, missingFromRow]
};
