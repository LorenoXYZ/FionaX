import { SAMPLE_CONTRACT_A } from "@/app/tools/contract-frequency/lib/sample";
import { MAX_DEPTH, MAX_INPUT_CHARS } from "@/app/tools/contract-frequency/lib/limits";

function chain(depth: number): unknown {
  if (depth === 0) {
    return { contractId: SAMPLE_CONTRACT_A, function: "step", children: [] };
  }
  return {
    contractId: SAMPLE_CONTRACT_A,
    function: "step",
    children: [chain(depth - 1)]
  };
}

export const emptyExport = JSON.stringify({ network: "mainnet", invocations: [] });

export const maxDepthExport = JSON.stringify({
  network: "testnet",
  invocations: [{ id: "max-depth", ledger: "9", effect: "committed", root: chain(MAX_DEPTH) }]
});

export const overDepthExport = JSON.stringify({
  network: "testnet",
  invocations: [{ id: "over-depth", ledger: "10", effect: "committed", root: chain(MAX_DEPTH + 1) }]
});

export const oversizedInput = "x".repeat(MAX_INPUT_CHARS + 1);

export const maxFunctionName = `f${"n".repeat(31)}`;

export const maxFunctionExport = JSON.stringify({
  network: "testnet",
  invocations: [
    {
      id: "max-fn",
      ledger: "1",
      effect: "failed",
      root: { contractId: SAMPLE_CONTRACT_A, function: maxFunctionName, children: [] }
    }
  ]
});
