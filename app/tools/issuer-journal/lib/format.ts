import type { FlowKind, SelectedAsset, StellarNetworkName } from "@/app/tools/issuer-journal/types";
import { copy } from "@/app/tools/issuer-journal/copy";
import { assetLabel } from "@/app/tools/issuer-journal/lib/asset-identity";
import { rowLabel } from "@/app/tools/issuer-journal/lib/row-links";

export function formatAmount(stroops: bigint): string {
  const sign = stroops < 0n ? "-" : "";
  const abs = stroops < 0n ? -stroops : stroops;
  return `${sign}${abs / 10_000_000n}.${(abs % 10_000_000n).toString().padStart(7, "0")}`;
}

export function formatAsset(asset: SelectedAsset): string {
  return `${asset.code} · ${assetLabel(asset)} · ${asset.type}`;
}

export function formatNetwork(network: StellarNetworkName): string {
  return network === "unspecified" ? "Network not stated" : network;
}

export function formatFlowKind(kind: FlowKind): string {
  return copy.flow[kind];
}

export function formatRowReference(index: number, field?: string): string {
  return field ? `${rowLabel(index)}, field ${field}` : rowLabel(index);
}

export function formatOperationId(id: string): string {
  return id;
}
