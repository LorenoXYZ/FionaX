import { Networks } from "@stellar/stellar-sdk";
import { FundingLineageFailure, type StellarNetworkName } from "../types";

export const NETWORK_PASSPHRASES: Record<StellarNetworkName, string> = {
  testnet: Networks.TESTNET,
  mainnet: Networks.PUBLIC
};

export function isNetworkName(value: unknown): value is StellarNetworkName {
  return value === "testnet" || value === "mainnet";
}

/**
 * Preserve the selected network and reject a mismatched passphrase when one is supplied.
 */
export function resolveNetwork(network: unknown, passphrase: unknown): StellarNetworkName {
  if (!isNetworkName(network)) {
    throw new FundingLineageFailure("unsupported_variant", "Choose testnet or mainnet.", [
      { field: "network", message: "Network must be the string testnet or mainnet." }
    ]);
  }
  if (passphrase === undefined || passphrase === null || passphrase === "") {
    return network;
  }
  if (typeof passphrase !== "string") {
    throw new FundingLineageFailure("malformed_data", "Network passphrase must be a string.", [
      { field: "network_passphrase", message: "Supply the exact Stellar network passphrase or omit the field." }
    ]);
  }
  if (passphrase !== NETWORK_PASSPHRASES[network]) {
    throw new FundingLineageFailure("invalid_input", "Network passphrase does not match the selected network.", [
      { field: "network_passphrase", message: `Expected the ${network} passphrase.` }
    ]);
  }
  return network;
}
