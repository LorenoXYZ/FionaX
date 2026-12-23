import {
  SAMPLE_ACCOUNT,
  SAMPLE_DEST,
  SAMPLE_SENDER,
  SAMPLE_TOKEN_1
} from "@/app/tools/token-event-ledger/lib/sample-catalog";

export const emptyEventsJson = JSON.stringify({ account: SAMPLE_ACCOUNT, events: [] });

export const maxUnitsEvent = {
  id: "evt-max-i128",
  contractId: SAMPLE_TOKEN_1,
  from: SAMPLE_SENDER,
  to: SAMPLE_ACCOUNT,
  amount: "170141183460469231731687303715884105727",
  decimals: 7
};

export const maxUnitsJson = JSON.stringify({
  account: SAMPLE_ACCOUNT,
  events: [maxUnitsEvent]
});

export const selfTransferEvent = {
  id: "evt-self-1",
  contractId: SAMPLE_TOKEN_1,
  from: SAMPLE_ACCOUNT,
  to: SAMPLE_ACCOUNT,
  amount: "25",
  decimals: 7
};

export const selfTransferJson = JSON.stringify({
  account: SAMPLE_ACCOUNT,
  events: [selfTransferEvent]
});

export const duplicateEvents = [
  {
    id: "evt-dup-1",
    contractId: SAMPLE_TOKEN_1,
    from: SAMPLE_SENDER,
    to: SAMPLE_ACCOUNT,
    amount: "10",
    decimals: 7
  },
  {
    id: "evt-dup-1",
    contractId: SAMPLE_TOKEN_1,
    from: SAMPLE_SENDER,
    to: SAMPLE_ACCOUNT,
    amount: "10",
    decimals: 7
  }
];

export const duplicateJson = JSON.stringify({
  account: SAMPLE_ACCOUNT,
  events: duplicateEvents
});

export const topicsI128Event = {
  id: "evt-topics-1",
  contractId: SAMPLE_TOKEN_1,
  topics: [
    { type: "symbol", value: "transfer" },
    { type: "address", value: SAMPLE_SENDER },
    { type: "address", value: SAMPLE_ACCOUNT }
  ],
  data: { type: "i128", value: "12" },
  decimals: "7"
};

export const topicsMapEvent = {
  id: "evt-map-1",
  contractId: SAMPLE_TOKEN_1,
  topics: ["transfer", SAMPLE_SENDER, SAMPLE_DEST],
  data: {
    type: "map",
    entries: [{ key: { type: "symbol", value: "amount" }, value: { type: "i128", value: "3" } }]
  },
  decimals: 7
};

export const cap67Event = {
  id: "evt-cap67-1",
  contractId: SAMPLE_TOKEN_1,
  topics: ["transfer", SAMPLE_SENDER, SAMPLE_ACCOUNT, "USDC:TEST"],
  data: { amount: "8" },
  decimals: 7
};

export const zeroAmountJson = JSON.stringify({
  account: SAMPLE_ACCOUNT,
  events: [
    {
      id: "evt-zero-1",
      contractId: SAMPLE_TOKEN_1,
      from: SAMPLE_SENDER,
      to: SAMPLE_ACCOUNT,
      amount: "0",
      decimals: 0
    }
  ]
});
