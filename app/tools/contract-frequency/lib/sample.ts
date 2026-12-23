import type { CallCountRow, FrequencyResult } from "../types";

export const SAMPLE_CONTRACT_A = "CAAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQC526";
export const SAMPLE_CONTRACT_B = "CABAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAFNSZ";
export const SAMPLE_CONTRACT_C = "CABQGAYDAMBQGAYDAMBQGAYDAMBQGAYDAMBQGAYDAMBQGAYDAMBQGCK3";

export const SAMPLE_INPUT = `{
  "network": "testnet",
  "invocations": [
    {
      "id": "sample-committed",
      "ledger": "1001",
      "effect": "committed",
      "root": {
        "contractId": "${SAMPLE_CONTRACT_B}",
        "function": "swap",
        "children": [
          { "contractId": "${SAMPLE_CONTRACT_A}", "function": "transfer", "children": [] },
          { "contractId": "${SAMPLE_CONTRACT_A}", "function": "transfer", "children": [] },
          {
            "contractId": "${SAMPLE_CONTRACT_C}",
            "function": "mint",
            "children": [
              { "contractId": "${SAMPLE_CONTRACT_A}", "function": "transfer", "children": [] }
            ]
          }
        ]
      }
    },
    {
      "id": "sample-attempt",
      "ledger": "1002",
      "effect": "attempted",
      "root": {
        "contractId": "${SAMPLE_CONTRACT_B}",
        "function": "swap",
        "children": [
          {
            "contractId": "${SAMPLE_CONTRACT_B}",
            "function": "swap",
            "children": [
              { "contractId": "${SAMPLE_CONTRACT_A}", "function": "transfer", "children": [] }
            ]
          },
          { "contractId": "${SAMPLE_CONTRACT_C}", "function": "transfer", "children": [] }
        ]
      }
    }
  ]
}`;

export const SAMPLE_EXPECTED = {
  network: "testnet",
  empty: false,
  incomplete: false,
  rows: [
    { contractId: SAMPLE_CONTRACT_A, functionName: "transfer", committedDirect: 0, committedNested: 3, attemptDirect: 0, attemptNested: 1 },
    { contractId: SAMPLE_CONTRACT_B, functionName: "swap", committedDirect: 1, committedNested: 0, attemptDirect: 1, attemptNested: 1 },
    { contractId: SAMPLE_CONTRACT_C, functionName: "mint", committedDirect: 0, committedNested: 1, attemptDirect: 0, attemptNested: 0 },
    { contractId: SAMPLE_CONTRACT_C, functionName: "transfer", committedDirect: 0, committedNested: 0, attemptDirect: 0, attemptNested: 1 }
  ]
};

export function sampleRow(result: FrequencyResult, contractId: string, functionName: string): CallCountRow | undefined {
  return result.counts.rows.find((row) => row.contractId === contractId && row.functionName === functionName);
}
