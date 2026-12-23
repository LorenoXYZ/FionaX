import { SAMPLE_CONTRACT_A } from "@/app/tools/contract-frequency/lib/sample";

export const secretSeed = `S${"A".repeat(55)}`;

export const notJson = "{ invocations: [";

export const invalidContractExport = JSON.stringify({
  network: "testnet",
  invocations: [
    {
      id: "bad-contract",
      ledger: "1",
      effect: "committed",
      root: { contractId: "GABC", function: "transfer", children: [] }
    }
  ]
});

export const numericLedgerExport = JSON.stringify({
  network: "testnet",
  invocations: [
    {
      id: "numeric-ledger",
      ledger: 1001,
      effect: "committed",
      root: { contractId: SAMPLE_CONTRACT_A, function: "transfer", children: [] }
    }
  ]
});

export const unsupportedNetworkExport = JSON.stringify({
  network: "futurenet",
  invocations: []
});
