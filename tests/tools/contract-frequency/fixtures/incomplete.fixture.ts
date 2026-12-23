import { SAMPLE_CONTRACT_A, SAMPLE_CONTRACT_B } from "@/app/tools/contract-frequency/lib/sample";

export const truncatedExport = JSON.stringify({
  network: "testnet",
  invocations: [
    {
      id: "truncated-tree",
      ledger: "2001",
      effect: "committed",
      root: {
        contractId: SAMPLE_CONTRACT_B,
        function: "swap",
        truncated: true,
        children: [{ contractId: SAMPLE_CONTRACT_A, function: "transfer", children: [] }]
      }
    }
  ]
});

export const missingEffectExport = JSON.stringify({
  network: "testnet",
  invocations: [
    {
      id: "missing-effect",
      ledger: "2002",
      root: { contractId: SAMPLE_CONTRACT_A, function: "transfer", children: [] }
    }
  ]
});

export const twoContractsSameFunction = JSON.stringify({
  network: "testnet",
  invocations: [
    {
      id: "two-contracts",
      ledger: "2003",
      effect: "committed",
      root: {
        contractId: SAMPLE_CONTRACT_B,
        function: "transfer",
        children: [{ contractId: SAMPLE_CONTRACT_A, function: "transfer", children: [] }]
      }
    }
  ]
});

export const recursiveExport = JSON.stringify({
  network: "testnet",
  invocations: [
    {
      id: "recursive",
      ledger: "2004",
      effect: "attempted",
      root: {
        contractId: SAMPLE_CONTRACT_B,
        function: "swap",
        children: [
          {
            contractId: SAMPLE_CONTRACT_B,
            function: "swap",
            children: [{ contractId: SAMPLE_CONTRACT_A, function: "transfer", children: [] }]
          }
        ]
      }
    }
  ]
});
