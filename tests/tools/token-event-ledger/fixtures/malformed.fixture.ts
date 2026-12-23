import { SAMPLE_ACCOUNT, SAMPLE_TOKEN_1 } from "@/app/tools/token-event-ledger/lib/sample-catalog";

export const invalidJson = "{";

export const secretJson = "S" + "A".repeat(55);

export const unsupportedRootJson = JSON.stringify({ hello: "world" });

export const missingAmountJson = JSON.stringify({
  account: SAMPLE_ACCOUNT,
  events: [
    {
      id: "evt-bad-1",
      contractId: SAMPLE_TOKEN_1,
      from: SAMPLE_ACCOUNT,
      to: SAMPLE_ACCOUNT
    }
  ]
});

export const floatAmountJson = JSON.stringify({
  account: SAMPLE_ACCOUNT,
  events: [
    {
      id: "evt-float-1",
      contractId: SAMPLE_TOKEN_1,
      from: SAMPLE_ACCOUNT,
      to: SAMPLE_ACCOUNT,
      amount: "1.5",
      decimals: 7
    }
  ]
});

export const invalidAccountJson = JSON.stringify({
  account: "GNOTAVALIDADDRESS",
  events: []
});
