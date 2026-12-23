import type { DataHistoryNetwork, FieldError } from "../types";

export const NETWORK_PASSPHRASES: Record<DataHistoryNetwork, string> = {
  testnet: "Test SDF Network ; September 2015",
  mainnet: "Public Global Stellar Network ; September 2015"
};

const HORIZON_HOST: Record<DataHistoryNetwork, string> = {
  testnet: "horizon-testnet.stellar.org",
  mainnet: "horizon.stellar.org"
};

export function parseNetwork(value: unknown): { ok: true; network: DataHistoryNetwork } | { ok: false; error: FieldError } {
  if (value === "testnet" || value === "mainnet") return { ok: true, network: value };
  if (value === "public") return { ok: true, network: "mainnet" };
  return {
    ok: false,
    error: { code: "unsupported_variant", field: "network", message: "network must be testnet or mainnet." }
  };
}

export function resolvePassphrase(
  network: DataHistoryNetwork,
  supplied: unknown
): { ok: true; passphrase: string } | { ok: false; error: FieldError } {
  const expected = NETWORK_PASSPHRASES[network];
  if (supplied === undefined || supplied === null || supplied === "") {
    return { ok: true, passphrase: expected };
  }
  if (typeof supplied !== "string") {
    return { ok: false, error: { code: "malformed_data", field: "networkPassphrase", message: "networkPassphrase must be a string." } };
  }
  if (supplied !== expected) {
    return {
      ok: false,
      error: {
        code: "invalid_input",
        field: "networkPassphrase",
        message: `networkPassphrase does not match ${network}.`
      }
    };
  }
  return { ok: true, passphrase: supplied };
}

export function horizonHostFor(network: DataHistoryNetwork): string {
  return HORIZON_HOST[network];
}

/** If a Horizon self link is present, it must belong to the declared network. */
export function checkHorizonLink(network: DataHistoryNetwork, href: unknown, field: string, row?: number): FieldError | null {
  if (href === undefined || href === null) return null;
  if (typeof href !== "string") {
    return { code: "malformed_data", field, row, message: `${field} must be a URL string.` };
  }
  const other: DataHistoryNetwork = network === "testnet" ? "mainnet" : "testnet";
  if (href.includes(HORIZON_HOST[other])) {
    return {
      code: "invalid_input",
      field,
      row,
      message: `${field} points at ${other} while the document declares ${network}.`
    };
  }
  return null;
}
