import { Networks } from "@stellar/stellar-sdk";

/** Deterministic public keys used only by the annotated sample. */
export const SAMPLE_ACCOUNTS = {
  root: "GCFIRY65OQE7DFP5KLNS2PF2LVZMUZYJX4OZIEQ36N2IQANUB5XVYOJR",
  funderA: "GCATS5YOVB6ROX2WUNKGNQ2MP3GMXDMKSG2O4N5CLX3A6W4PZGZZI55U",
  accountB: "GDWUSKGGFDI4FRXK5EBTRECZSVQSSWJHHJOGH6JWG3AUMFFMQ435DIAG",
  accountC: "GDFJHLAXAUMHA4OWPOB4P7YO72AQR2HMIUYFOXLXE2DZGM633K7HZDQP",
  other: "GBXHUHG5FGYLPD6RHL2MKWMP572O6KUXCZXDZJXS4T57ZTMAKBN7DWXN"
} as const;

const HASH = {
  funderA: "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  accountB: "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
  accountC: "cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc",
  other: "dddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd",
  recreateB: "eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee",
  failed: "ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff"
};

function operation(partial: {
  id: string;
  hash: string;
  createdAt: string;
  funder: string;
  account: string;
  balance: string;
  successful?: boolean;
}) {
  return {
    id: partial.id,
    paging_token: partial.id,
    transaction_successful: partial.successful ?? true,
    source_account: partial.funder,
    type: "create_account",
    type_i: 0,
    created_at: partial.createdAt,
    transaction_hash: partial.hash,
    starting_balance: partial.balance,
    funder: partial.funder,
    account: partial.account
  };
}

export const annotatedSample = {
  network: "testnet" as const,
  network_passphrase: Networks.TESTNET,
  account: SAMPLE_ACCOUNTS.accountB,
  roots: [SAMPLE_ACCOUNTS.root],
  notes: [
    "ACCOUNT_B and ACCOUNT_C are both funded by FUNDER_A. That shared source is not a common-owner claim.",
    "ACCOUNT_B is created again after a merge. The later row is a new incarnation of the same address."
  ],
  operations: [
    operation({
      id: "1001",
      hash: HASH.funderA,
      createdAt: "2024-01-01T00:00:00Z",
      funder: SAMPLE_ACCOUNTS.root,
      account: SAMPLE_ACCOUNTS.funderA,
      balance: "100.0000000"
    }),
    operation({
      id: "1002",
      hash: HASH.accountB,
      createdAt: "2024-01-02T00:00:00Z",
      funder: SAMPLE_ACCOUNTS.funderA,
      account: SAMPLE_ACCOUNTS.accountB,
      balance: "10.0000000"
    }),
    operation({
      id: "1003",
      hash: HASH.accountC,
      createdAt: "2024-01-03T00:00:00Z",
      funder: SAMPLE_ACCOUNTS.funderA,
      account: SAMPLE_ACCOUNTS.accountC,
      balance: "10.0000000"
    }),
    operation({
      id: "1004",
      hash: HASH.other,
      createdAt: "2024-01-04T00:00:00Z",
      funder: SAMPLE_ACCOUNTS.root,
      account: SAMPLE_ACCOUNTS.other,
      balance: "20.0000000"
    }),
    operation({
      id: "1005",
      hash: HASH.recreateB,
      createdAt: "2024-01-05T00:00:00Z",
      funder: SAMPLE_ACCOUNTS.other,
      account: SAMPLE_ACCOUNTS.accountB,
      balance: "5.0000000"
    }),
    operation({
      id: "1006",
      hash: HASH.failed,
      createdAt: "2024-01-06T00:00:00Z",
      funder: SAMPLE_ACCOUNTS.other,
      account: SAMPLE_ACCOUNTS.accountC,
      balance: "1.0000000",
      successful: false
    })
  ]
};

export const sampleExpected = {
  earliestAccounts: [SAMPLE_ACCOUNTS.accountB, SAMPLE_ACCOUNTS.funderA],
  earliestFunders: [SAMPLE_ACCOUNTS.funderA, SAMPLE_ACCOUNTS.root],
  recreationFunder: SAMPLE_ACCOUNTS.other,
  sharedFunder: SAMPLE_ACCOUNTS.funderA,
  sharedAccounts: [SAMPLE_ACCOUNTS.accountB, SAMPLE_ACCOUNTS.accountC]
};

/** Pretty-printed sample JSON that users can load, replace, and reset. */
export function loadAnnotatedSample(): { account: string; network: "testnet"; raw: string } {
  return {
    account: annotatedSample.account,
    network: "testnet",
    raw: JSON.stringify(annotatedSample, null, 2)
  };
}
