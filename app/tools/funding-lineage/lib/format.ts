import type { AssetIdentity, PathFlag, StellarNetworkName } from "../types";
import { formatStroops } from "./stroops";

export function formatAccount(account: string): string {
  if (account.length < 12) return account;
  return `${account.slice(0, 4)}…${account.slice(-4)}`;
}

export function formatNetwork(network: StellarNetworkName): string {
  return network === "mainnet" ? "Public network" : "Test network";
}

export function formatAsset(asset: AssetIdentity): string {
  return asset.type === "native" ? "XLM (native)" : `${asset.code} · ${asset.issuer}`;
}

export function formatBalance(stroops: string): string {
  return `${formatStroops(stroops)} XLM`;
}

export function formatFlag(flag: PathFlag): string {
  if (flag === "cycle") return "Cycle detected";
  if (flag === "missing_ancestor") return "Missing ancestor";
  return "Ancestor creation is later than the funding event";
}

export function formatRowRef(row: number, field?: string): string {
  return field ? `Row ${row}, field ${field}` : `Row ${row}`;
}
