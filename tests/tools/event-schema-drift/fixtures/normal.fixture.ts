import { SAMPLE_ACCOUNT, SAMPLE_CONTRACT, SAMPLE_DOCUMENT, SAMPLE_EXPECTED, SAMPLE_JSON } from "@/app/tools/event-schema-drift/lib/sample";

export const contractId = SAMPLE_CONTRACT;
export const accountId = SAMPLE_ACCOUNT;
export const normalDocument = SAMPLE_DOCUMENT;
export const expected = SAMPLE_EXPECTED;

export function normalJson() {
  return SAMPLE_JSON;
}

export const nestedReorderDocument = {
  network: "testnet",
  baseline: {
    startLedger: "2000",
    endLedger: "2009",
    events: [
      {
        id: "n-1",
        ledger: "2000",
        contractId,
        type: "contract",
        topics: [{ type: "symbol", value: "config" }],
        data: {
          type: "map",
          entries: [
            {
              key: { type: "symbol", value: "meta" },
              value: {
                type: "map",
                entries: [
                  { key: { type: "symbol", value: "b" }, value: { type: "u32", value: "2" } },
                  { key: { type: "symbol", value: "a" }, value: { type: "u32", value: "1" } }
                ]
              }
            },
            { key: { type: "symbol", value: "flag" }, value: { type: "bool", value: true } }
          ]
        }
      }
    ]
  },
  comparison: {
    startLedger: "2010",
    endLedger: "2019",
    events: [
      {
        id: "n-2",
        ledger: "2010",
        contractId,
        type: "contract",
        topics: [{ type: "symbol", value: "config" }],
        data: {
          type: "map",
          entries: [
            { key: { type: "symbol", value: "flag" }, value: { type: "bool", value: false } },
            {
              key: { type: "symbol", value: "meta" },
              value: {
                type: "map",
                entries: [
                  { key: { type: "symbol", value: "a" }, value: { type: "u32", value: "9" } },
                  { key: { type: "symbol", value: "b" }, value: { type: "u32", value: "8" } }
                ]
              }
            }
          ]
        }
      }
    ]
  }
};
