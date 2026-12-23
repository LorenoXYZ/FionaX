import { Keypair, MuxedAccount, Account } from "@stellar/stellar-sdk";

function pub(seed: number): string {
  return Keypair.fromRawEd25519Seed(Buffer.alloc(32, seed)).publicKey();
}

export const SAMPLE_SOURCE = pub(1);
export const SAMPLE_MONTHLY = pub(2);
export const SAMPLE_WEEKLY = pub(3);
export const SAMPLE_ONE_OFF = pub(4);
export const SAMPLE_ISSUER_A = pub(5);
export const SAMPLE_ISSUER_B = pub(6);
export const SAMPLE_MUXED_ID = "42";
export const SAMPLE_MUXED = new MuxedAccount(new Account(SAMPLE_MONTHLY, "0"), SAMPLE_MUXED_ID).accountId();

const HASH = {
  a: "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  b: "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
  c: "cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc",
  d: "dddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd",
  e: "eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee",
  f: "ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff"
};

function payment(row: {
  id: string;
  created_at: string;
  to: string;
  amount: string;
  hash: string;
  asset?: { code: string; issuer: string; type: "credit_alphanum4" | "credit_alphanum12" };
  muxed?: { address: string; id: string };
}): Record<string, unknown> {
  const record: Record<string, unknown> = {
    id: row.id,
    paging_token: row.id,
    transaction_successful: true,
    source_account: SAMPLE_SOURCE,
    type: "payment",
    created_at: row.created_at,
    transaction_hash: row.hash,
    from: SAMPLE_SOURCE,
    to: row.to,
    amount: row.amount,
    asset_type: row.asset ? row.asset.type : "native"
  };
  if (row.asset) {
    record.asset_code = row.asset.code;
    record.asset_issuer = row.asset.issuer;
  }
  if (row.muxed) {
    record.to_muxed = row.muxed.address;
    record.to_muxed_id = row.muxed.id;
  }
  return record;
}

/** Deterministic annotated sample covering monthly, weekly, leap-day, muxed, duplicate, and one-off rows. */
export const SAMPLE_DOCUMENT = {
  network: "testnet",
  network_passphrase: "Test SDF Network ; September 2015",
  source_account: SAMPLE_SOURCE,
  as_of: "2024-04-02T00:00:00Z",
  _links: {
    self: { href: "https://horizon-testnet.stellar.org/accounts/example/payments" }
  },
  _embedded: {
    records: [
      payment({ id: "101", created_at: "2024-01-15T12:00:00Z", to: SAMPLE_MONTHLY, amount: "100.0000000", hash: HASH.a }),
      payment({ id: "102", created_at: "2024-02-15T12:00:00Z", to: SAMPLE_MONTHLY, amount: "100.0000000", hash: HASH.a }),
      payment({ id: "103", created_at: "2024-03-15T12:00:00Z", to: SAMPLE_MONTHLY, amount: "100.0000000", hash: HASH.a }),
      payment({
        id: "201",
        created_at: "2024-03-04T09:00:00Z",
        to: SAMPLE_WEEKLY,
        amount: "25.0000000",
        hash: HASH.b,
        asset: { code: "USDC", issuer: SAMPLE_ISSUER_A, type: "credit_alphanum4" }
      }),
      payment({
        id: "202",
        created_at: "2024-03-11T09:00:00Z",
        to: SAMPLE_WEEKLY,
        amount: "25.0000000",
        hash: HASH.b,
        asset: { code: "USDC", issuer: SAMPLE_ISSUER_A, type: "credit_alphanum4" }
      }),
      payment({
        id: "203",
        created_at: "2024-03-18T09:00:00Z",
        to: SAMPLE_WEEKLY,
        amount: "25.0000000",
        hash: HASH.b,
        asset: { code: "USDC", issuer: SAMPLE_ISSUER_A, type: "credit_alphanum4" }
      }),
      payment({
        id: "204",
        created_at: "2024-04-01T09:00:00Z",
        to: SAMPLE_WEEKLY,
        amount: "25.0000000",
        hash: HASH.b,
        asset: { code: "USDC", issuer: SAMPLE_ISSUER_A, type: "credit_alphanum4" }
      }),
      payment({
        id: "204",
        created_at: "2024-04-01T09:00:00Z",
        to: SAMPLE_WEEKLY,
        amount: "25.0000000",
        hash: HASH.b,
        asset: { code: "USDC", issuer: SAMPLE_ISSUER_A, type: "credit_alphanum4" }
      }),
      payment({ id: "301", created_at: "2024-01-31T08:00:00Z", to: SAMPLE_MONTHLY, amount: "50.0000000", hash: HASH.c }),
      payment({ id: "302", created_at: "2024-02-29T08:00:00Z", to: SAMPLE_MONTHLY, amount: "50.0000000", hash: HASH.c }),
      payment({ id: "303", created_at: "2024-03-31T08:00:00Z", to: SAMPLE_MONTHLY, amount: "50.0000000", hash: HASH.c }),
      payment({
        id: "401",
        created_at: "2024-01-31T10:00:00Z",
        to: SAMPLE_MONTHLY,
        amount: "10.0000000",
        hash: HASH.d,
        muxed: { address: SAMPLE_MUXED, id: SAMPLE_MUXED_ID }
      }),
      payment({
        id: "402",
        created_at: "2024-02-29T10:00:00Z",
        to: SAMPLE_MONTHLY,
        amount: "10.0000000",
        hash: HASH.d,
        muxed: { address: SAMPLE_MUXED, id: SAMPLE_MUXED_ID }
      }),
      payment({
        id: "403",
        created_at: "2024-03-31T10:00:00Z",
        to: SAMPLE_MONTHLY,
        amount: "10.0000000",
        hash: HASH.d,
        muxed: { address: SAMPLE_MUXED, id: SAMPLE_MUXED_ID }
      }),
      payment({ id: "501", created_at: "2024-03-10T16:00:00Z", to: SAMPLE_ONE_OFF, amount: "1.0000000", hash: HASH.e }),
      payment({
        id: "601",
        created_at: "2024-03-04T09:00:00Z",
        to: SAMPLE_WEEKLY,
        amount: "25.0000000",
        hash: HASH.f,
        asset: { code: "USDC", issuer: SAMPLE_ISSUER_B, type: "credit_alphanum4" }
      })
    ]
  }
};

export const SAMPLE_EXPORT = `${JSON.stringify(SAMPLE_DOCUMENT, null, 2)}\n`;
