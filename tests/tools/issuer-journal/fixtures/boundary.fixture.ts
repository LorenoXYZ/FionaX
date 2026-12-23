import { holderA, issuer, payment } from "@/tests/tools/issuer-journal/fixtures/normal.fixture";

export const oneStroopPayment = payment({ id: "3001", amount: "0.0000001" });
export const maxStroopPayment = payment({ id: "3002", amount: "922337203685.4775807" });
export const zeroAmountPayment = payment({ id: "3003", amount: "0.0000000" });
export const alphanum12Envelope = {
  network: "mainnet",
  asset_type: "credit_alphanum12",
  asset_code: "LONGUSD",
  asset_issuer: issuer,
  operations: [
    payment({
      id: "3004",
      asset_type: "credit_alphanum12",
      asset_code: "LONGUSD",
      amount: "2.5000000",
      to: holderA
    })
  ]
};
export const hundredRows = Array.from({ length: 100 }, (_, index) => payment({ id: String(4000 + index), amount: "0.0000001" }));
export const hundredAndOneRows = [...hundredRows, payment({ id: "4101" })];
