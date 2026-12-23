import { Account, Keypair, MuxedAccount } from "@stellar/stellar-sdk";

export function publicKey(seed: number): string {
  return Keypair.fromRawEd25519Seed(Buffer.alloc(32, seed)).publicKey();
}

export const SOURCE = publicKey(1);
export const MONTHLY = publicKey(2);
export const WEEKLY = publicKey(3);
export const ONE_OFF = publicKey(4);
export const ISSUER_A = publicKey(5);
export const ISSUER_B = publicKey(6);
export const MUXED_ID = "42";
export const MUXED = new MuxedAccount(new Account(MONTHLY, "0"), MUXED_ID).accountId();

export function txHash(n: number): string {
  return n.toString(16).padStart(64, "0");
}

export function paymentRecord(options: {
  id: string;
  created_at: string;
  to: string;
  amount: string;
  hash?: string;
  from?: string;
  successful?: boolean;
  type?: string;
  asset?: { type: "credit_alphanum4" | "credit_alphanum12"; code: string; issuer: string };
  muxed?: { address: string; id: string };
}): Record<string, unknown> {
  const record: Record<string, unknown> = {
    id: options.id,
    paging_token: options.id,
    transaction_successful: options.successful ?? true,
    type: options.type ?? "payment",
    created_at: options.created_at,
    transaction_hash: options.hash ?? txHash(Number(options.id) || 1),
    from: options.from ?? SOURCE,
    to: options.to,
    amount: options.amount,
    asset_type: options.asset ? options.asset.type : "native"
  };
  if (options.asset) {
    record.asset_code = options.asset.code;
    record.asset_issuer = options.asset.issuer;
  }
  if (options.muxed) {
    record.to_muxed = options.muxed.address;
    record.to_muxed_id = options.muxed.id;
  }
  return record;
}

export function exportPage(
  records: Record<string, unknown>[],
  extra: Record<string, unknown> = {}
): string {
  return JSON.stringify({
    network: "testnet",
    source_account: SOURCE,
    as_of: "2024-04-02T00:00:00Z",
    _embedded: { records },
    ...extra
  });
}
