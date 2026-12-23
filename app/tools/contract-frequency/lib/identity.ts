import { StrKey } from "@stellar/stellar-sdk";
import { MAX_FUNCTION_LENGTH, MAX_INVOCATION_ID_LENGTH } from "./limits";

const FUNCTION_NAME = new RegExp(`^[A-Za-z_][A-Za-z0-9_]{0,${MAX_FUNCTION_LENGTH - 1}}$`);
const LEDGER_ID = /^(0|[1-9][0-9]*)$/;
const INVOCATION_ID = new RegExp(`^[A-Za-z0-9._-]{1,${MAX_INVOCATION_ID_LENGTH}}$`);

export function isContractId(value: string): boolean {
  return StrKey.isValidContract(value);
}

export function isFunctionName(value: string): boolean {
  return FUNCTION_NAME.test(value);
}

export function isLedgerId(value: string): boolean {
  return LEDGER_ID.test(value);
}

export function isInvocationId(value: string): boolean {
  return INVOCATION_ID.test(value);
}

export function callKey(contractId: string, functionName: string): string {
  return `${contractId}:${functionName}`;
}
