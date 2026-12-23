import { SAMPLE_CONTRACT_A, SAMPLE_CONTRACT_B, SAMPLE_CONTRACT_C, SAMPLE_INPUT } from "@/app/tools/contract-frequency/lib/sample";

export { SAMPLE_CONTRACT_A, SAMPLE_CONTRACT_B, SAMPLE_CONTRACT_C };

export const normalExport = SAMPLE_INPUT;

export const normalObject = JSON.parse(SAMPLE_INPUT) as {
  network: string;
  invocations: unknown[];
};
