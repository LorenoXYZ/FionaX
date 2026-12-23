export const keys = {
  root: "GCFIRY65OQE7DFP5KLNS2PF2LVZMUZYJX4OZIEQ36N2IQANUB5XVYOJR",
  funderA: "GCATS5YOVB6ROX2WUNKGNQ2MP3GMXDMKSG2O4N5CLX3A6W4PZGZZI55U",
  accountB: "GDWUSKGGFDI4FRXK5EBTRECZSVQSSWJHHJOGH6JWG3AUMFFMQ435DIAG",
  accountC: "GDFJHLAXAUMHA4OWPOB4P7YO72AQR2HMIUYFOXLXE2DZGM633K7HZDQP",
  other: "GBXHUHG5FGYLPD6RHL2MKWMP572O6KUXCZXDZJXS4T57ZTMAKBN7DWXN",
  extra: "GCFIOX77D2ZYIUKXPLGVV7XEAVCWK2G5PSE6BEEGHICVPPD26SPRPPVB"
} as const;

export const hashes = {
  a: "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  b: "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
  c: "cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc",
  d: "dddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd",
  e: "eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee",
  f: "ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff"
} as const;

export function creation(partial: {
  id: string;
  hash: string;
  createdAt: string;
  funder: string;
  account: string;
  balance?: string;
  successful?: boolean | null;
}) {
  const row: Record<string, unknown> = {
    id: partial.id,
    paging_token: partial.id,
    source_account: partial.funder,
    type: "create_account",
    type_i: 0,
    created_at: partial.createdAt,
    transaction_hash: partial.hash,
    starting_balance: partial.balance ?? "10.0000000",
    funder: partial.funder,
    account: partial.account
  };
  if (partial.successful !== null) {
    row.transaction_successful = partial.successful ?? true;
  }
  return row;
}
