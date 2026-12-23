export const SAMPLE_ACCOUNT = "GDUKMGUGDZQK6YHYA5Z6AY2G4XDSZPSZ3SW5UN3ARVMO6QSRDWP5YLEX";
export const SAMPLE_OTHER_ACCOUNT = "GCKA6K5PCQ6PNF5RQBF7PQDJWRHO6UOGFMRLK3DYHDOI244V47XKQ4GP";

/** Annotated sample document. Comments live in the UI, not in the JSON. */
export const SAMPLE_DOCUMENT = {
  network: "testnet",
  networkPassphrase: "Test SDF Network ; September 2015",
  accountId: SAMPLE_ACCOUNT,
  name: "config",
  snapshot: {
    pagingToken: "1000",
    present: true,
    value: "b25l"
  },
  historyComplete: true,
  records: [
    {
      id: "1001",
      paging_token: "1001",
      transaction_hash: "tx-write-two",
      transaction_successful: true,
      source_account: SAMPLE_ACCOUNT,
      type: "manage_data",
      name: "config",
      value: "dHdv"
    },
    {
      id: "1002",
      paging_token: "1002",
      transaction_hash: "tx-other-account",
      transaction_successful: true,
      source_account: SAMPLE_OTHER_ACCOUNT,
      type: "manage_data",
      name: "config",
      value: "b3RoZXI="
    },
    {
      id: "1003",
      paging_token: "1003",
      transaction_hash: "tx-failed",
      transaction_successful: false,
      source_account: SAMPLE_ACCOUNT,
      type: "manage_data",
      name: "config",
      value: "ZmFpbA=="
    },
    {
      id: "1004",
      paging_token: "1004",
      transaction_hash: "tx-repeat",
      transaction_successful: true,
      source_account: SAMPLE_ACCOUNT,
      type: "manage_data",
      name: "config",
      value: "dHdv"
    },
    {
      id: "1005",
      paging_token: "1005",
      transaction_hash: "tx-delete",
      transaction_successful: true,
      source_account: SAMPLE_ACCOUNT,
      type: "manage_data",
      name: "config",
      value: null
    },
    {
      id: "1006",
      paging_token: "1006",
      transaction_hash: "tx-shared",
      transaction_successful: true,
      source_account: SAMPLE_ACCOUNT,
      type: "manage_data",
      name: "config",
      value: "YWE="
    },
    {
      id: "1007",
      paging_token: "1007",
      transaction_hash: "tx-shared",
      transaction_successful: true,
      source_account: SAMPLE_ACCOUNT,
      type: "manage_data",
      name: "config",
      value: "YmI="
    }
  ]
};

export const SAMPLE_JSON = JSON.stringify(SAMPLE_DOCUMENT, null, 2);

export const SAMPLE_ANNOTATIONS = [
  "Snapshot holds config = one (base64 b25l) at paging token 1000.",
  "Row 1 writes two. Row 2 is another account and is excluded. Row 3 failed and is excluded.",
  "Row 4 writes two again, so the step is a repeated write.",
  "Row 5 deletes the key with value null. That is not a zero-byte value.",
  "Rows 6 and 7 share transaction tx-shared and write aa then bb."
];

export const SAMPLE_EXPECTED = {
  stepCount: 5,
  exclusionCount: 2,
  finalHex: "6262",
  firstPreviousHex: "6f6e65",
  firstNextHex: "74776f"
};
