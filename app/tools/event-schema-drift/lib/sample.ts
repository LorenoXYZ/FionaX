import { StrKey } from "@stellar/stellar-sdk";

export const SAMPLE_CONTRACT = StrKey.encodeContract(Buffer.alloc(32, 7));
export const SAMPLE_ACCOUNT = "GDWUSKGGFDI4FRXK5EBTRECZSVQSSWJHHJOGH6JWG3AUMFFMQ435DIAG";

const mapAmountFrom = {
  type: "map",
  entries: [
    { key: { type: "symbol", value: "amount" }, value: { type: "i128", value: "25" } },
    { key: { type: "symbol", value: "from" }, value: { type: "address", value: SAMPLE_ACCOUNT } }
  ]
};

const mapFromAmount = {
  type: "map",
  entries: [
    { key: { type: "symbol", value: "from" }, value: { type: "address", value: SAMPLE_ACCOUNT } },
    { key: { type: "symbol", value: "amount" }, value: { type: "i128", value: "40" } }
  ]
};

export const SAMPLE_DOCUMENT = {
  network: "testnet",
  baseline: {
    startLedger: "1000",
    endLedger: "1099",
    events: [
      {
        id: "b-1",
        ledger: "1000",
        contractId: SAMPLE_CONTRACT,
        type: "contract",
        topics: [
          { type: "symbol", value: "transfer" },
          { type: "address", value: SAMPLE_ACCOUNT }
        ],
        data: mapAmountFrom
      },
      {
        id: "b-2",
        ledger: "1004",
        contractId: SAMPLE_CONTRACT,
        type: "contract",
        topics: [
          { type: "symbol", value: "transfer" },
          { type: "address", value: SAMPLE_ACCOUNT }
        ],
        data: mapFromAmount
      },
      {
        id: "b-3",
        ledger: "1010",
        contractId: SAMPLE_CONTRACT,
        type: "contract",
        topics: [{ type: "symbol", value: "mint" }],
        data: { type: "vec", value: [{ type: "u32", value: "1" }, { type: "u32", value: "2" }] }
      }
    ]
  },
  comparison: {
    startLedger: "1100",
    endLedger: "1199",
    events: [
      {
        id: "c-1",
        ledger: "1100",
        contractId: SAMPLE_CONTRACT,
        type: "contract",
        topics: [
          { type: "symbol", value: "transfer" },
          { type: "address", value: SAMPLE_ACCOUNT }
        ],
        data: {
          type: "map",
          entries: [
            { key: { type: "symbol", value: "amount" }, value: { type: "i128", value: "99" } },
            { key: { type: "symbol", value: "from" }, value: { type: "address", value: SAMPLE_ACCOUNT } }
          ]
        }
      },
      {
        id: "c-2",
        ledger: "1108",
        contractId: SAMPLE_CONTRACT,
        type: "contract",
        topics: [{ type: "symbol", value: "mint" }],
        data: { type: "vec", value: [{ type: "i128", value: "1" }, { type: "i128", value: "2" }] }
      }
    ]
  }
};

export const SAMPLE_JSON = JSON.stringify(SAMPLE_DOCUMENT, null, 2);

export const SAMPLE_EXPECTED = {
  outcome: "drift" as const,
  transferSignature: "[symbol,address]|map{symbol:amount:i128,symbol:from:address}",
  mintBaseline: "[symbol]|vec<u32,u32>",
  mintComparison: "[symbol]|vec<i128,i128>",
  transferLedger: "1000",
  mintChangedLedger: "1108"
};

export function sampleAnnotations(): string[] {
  return [
    "baseline.events[0] and baseline.events[1] use the same map keys in different order.",
    "comparison.events[0] keeps the transfer map shape and changes only scalar values.",
    "mint changes from vec<u32,u32> to vec<i128,i128>, which is drift."
  ];
}
