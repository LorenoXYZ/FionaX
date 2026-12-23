import { SAMPLE_ACCOUNT } from "@/app/tools/data-history/lib/sample";

const name64 = "n".repeat(64);
const value64 = Buffer.alloc(64, 7).toString("base64");

export const boundaryDocument = {
  network: "testnet",
  accountId: SAMPLE_ACCOUNT,
  name: name64,
  snapshot: { present: true, value: "", pagingToken: "1" },
  historyComplete: true,
  records: [
    {
      id: "2",
      paging_token: "2",
      transaction_hash: "tx-max",
      transaction_successful: true,
      source_account: SAMPLE_ACCOUNT,
      type: "manage_data",
      name: name64,
      value: value64
    },
    {
      id: "3",
      paging_token: "3",
      transaction_hash: "tx-zero",
      transaction_successful: true,
      source_account: SAMPLE_ACCOUNT,
      type: "manage_data",
      name: name64,
      value: ""
    }
  ]
};

export const emptyRecordsDocument = {
  network: "mainnet",
  accountId: SAMPLE_ACCOUNT,
  name: "config",
  snapshot: { present: false },
  records: []
};

export { name64, value64 };
