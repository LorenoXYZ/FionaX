import type { StoredValue } from "../types";

export function formatStoredValue(value: StoredValue): string {
  if (value.kind === "absent") return "absent (no key)";
  if (value.kind === "deleted") return "deleted";
  if (value.byteLength === 0) return "zero-byte value (0 bytes)";
  const preview = value.text !== null ? ` text=${JSON.stringify(value.text)}` : "";
  return `${value.byteLength} byte${value.byteLength === 1 ? "" : "s"} hex=${value.hex}${preview}`;
}

export function formatPagingToken(token: string): string {
  return token;
}

export function formatNetworkLabel(network: string, passphrase: string): string {
  return `${network} · ${passphrase}`;
}

export function formatRowRef(row?: number, field?: string): string {
  if (row && field) return `Row ${row} · ${field}`;
  if (row) return `Row ${row}`;
  if (field) return field;
  return "input";
}
