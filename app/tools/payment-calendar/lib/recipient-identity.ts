import { MuxedAccount, StrKey } from "@stellar/stellar-sdk";

export interface RecipientIdentity {
  recipient: string;
  recipientBase: string;
  muxedId?: string;
}

function muxedIdFromUnknown(value: unknown): string | undefined {
  if (typeof value === "string" && /^(0|[1-9]\d{0,19})$/.test(value)) return value;
  if (typeof value === "number" && Number.isSafeInteger(value) && value >= 0) return String(value);
  return undefined;
}

/** Resolve destination identity, keeping muxed address and muxed ID when present. */
export function readRecipientIdentity(
  record: Record<string, unknown>
): RecipientIdentity | { error: string; field: string } {
  const to = record.to;
  const toMuxed = record.to_muxed;
  const declaredId = muxedIdFromUnknown(record.to_muxed_id);

  if (typeof toMuxed === "string" && toMuxed.length > 0) {
    if (!StrKey.isValidMed25519PublicKey(toMuxed)) {
      return { error: "to_muxed is not a valid muxed M… address.", field: "to_muxed" };
    }
    const decoded = MuxedAccount.fromAddress(toMuxed, "0");
    const base = decoded.baseAccount().accountId();
    const id = decoded.id();
    if (typeof to === "string" && to.length > 0 && to !== base) {
      return { error: "to does not match the base account of to_muxed.", field: "to" };
    }
    if (declaredId !== undefined && declaredId !== id) {
      return { error: "to_muxed_id does not match to_muxed.", field: "to_muxed_id" };
    }
    return { recipient: toMuxed, recipientBase: base, muxedId: id };
  }

  if (typeof to !== "string" || !StrKey.isValidEd25519PublicKey(to)) {
    return { error: "to is missing or not a public G… account.", field: "to" };
  }

  if (declaredId !== undefined) {
    return { recipient: to, recipientBase: to, muxedId: declaredId };
  }

  return { recipient: to, recipientBase: to };
}

export function seriesKey(parts: {
  recipientBase: string;
  muxedId?: string;
  assetKey: string;
  amountStroops: bigint;
}): string {
  return `${parts.recipientBase}|muxed:${parts.muxedId ?? ""}|${parts.assetKey}|${parts.amountStroops.toString()}`;
}
