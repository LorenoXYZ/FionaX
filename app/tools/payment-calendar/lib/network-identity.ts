import type { NetworkId } from "../types";

const PUBLIC_PASSPHRASE = "Public Global Stellar Network ; September 2015";
const TESTNET_PASSPHRASE = "Test SDF Network ; September 2015";

function fromHref(href: string): NetworkId {
  if (href.includes("horizon-testnet.stellar.org")) return "testnet";
  if (href.includes("horizon.stellar.org")) return "mainnet";
  return "unknown";
}

/** Preserve network identity from an explicit field, passphrase, or Horizon link. */
export function readNetworkIdentity(document: Record<string, unknown>): {
  network: NetworkId;
  conflict: boolean;
} {
  const found = new Set<NetworkId>();

  if (document.network === "testnet" || document.network === "mainnet") {
    found.add(document.network);
  }
  if (document.network_passphrase === TESTNET_PASSPHRASE) found.add("testnet");
  if (document.network_passphrase === PUBLIC_PASSPHRASE) found.add("mainnet");

  const links = document._links;
  if (links && typeof links === "object") {
    const self = (links as Record<string, unknown>).self;
    if (self && typeof self === "object" && typeof (self as { href?: unknown }).href === "string") {
      const detected = fromHref((self as { href: string }).href);
      if (detected !== "unknown") found.add(detected);
    }
  }

  if (found.size > 1) return { network: "unknown", conflict: true };
  if (found.size === 1) return { network: [...found][0], conflict: false };
  return { network: "unknown", conflict: false };
}

export function hasNextPage(document: Record<string, unknown>): boolean {
  const links = document._links;
  if (!links || typeof links !== "object") return false;
  const next = (links as Record<string, unknown>).next;
  if (!next || typeof next !== "object") return false;
  const href = (next as { href?: unknown }).href;
  return typeof href === "string" && href.length > 0;
}
