import { SAMPLE_ACCOUNT } from "@/app/tools/data-history/lib/sample";

export const incompleteDocument = {
  network: "testnet",
  accountId: SAMPLE_ACCOUNT,
  name: "config",
  snapshot: { present: false, pagingToken: "10" },
  historyComplete: false,
  records: [
    {
      id: "11",
      paging_token: "11",
      transaction_hash: "tx-missing-success",
      source_account: SAMPLE_ACCOUNT,
      type: "manage_data",
      name: "config",
      value: "b25l"
    },
    {
      id: "12",
      paging_token: "12",
      transaction_hash: "tx-absent-delete",
      transaction_successful: true,
      source_account: SAMPLE_ACCOUNT,
      type: "manage_data",
      name: "config",
      value: null
    }
  ]
};

export const gappedOrderDocument = {
  network: "testnet",
  accountId: SAMPLE_ACCOUNT,
  name: "config",
  snapshot: { present: true, value: "b25l", pagingToken: "20" },
  records: [
    {
      id: "22",
      paging_token: "22",
      transaction_hash: "tx-later",
      transaction_successful: true,
      source_account: SAMPLE_ACCOUNT,
      type: "manage_data",
      name: "config",
      value: "dHdv"
    },
    {
      id: "21",
      paging_token: "21",
      transaction_hash: "tx-earlier",
      transaction_successful: true,
      source_account: SAMPLE_ACCOUNT,
      type: "manage_data",
      name: "config",
      value: "YWE="
    }
  ]
};
