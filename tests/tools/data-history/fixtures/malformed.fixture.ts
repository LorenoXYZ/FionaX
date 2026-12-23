import { SAMPLE_ACCOUNT } from "@/app/tools/data-history/lib/sample";

export const malformedNameDocument = {
  network: "testnet",
  accountId: SAMPLE_ACCOUNT,
  name: "n".repeat(65),
  snapshot: { present: false },
  records: []
};

export const malformedBase64Document = {
  network: "testnet",
  accountId: SAMPLE_ACCOUNT,
  name: "config",
  snapshot: { present: true, value: "b25l" },
  records: [
    {
      id: "2",
      paging_token: "2",
      transaction_hash: "tx-bad",
      transaction_successful: true,
      source_account: SAMPLE_ACCOUNT,
      type: "manage_data",
      name: "config",
      value: "%%%not-base64%%%"
    }
  ]
};

export const malformedJson = "{not json";
