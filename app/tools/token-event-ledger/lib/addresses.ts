import { StrKey } from "@stellar/stellar-sdk";

export function isContractId(value: string): boolean {
  return StrKey.isValidContract(value);
}

export function isAccountAddress(value: string): boolean {
  return StrKey.isValidEd25519PublicKey(value) || StrKey.isValidContract(value);
}

export function isTransferParty(value: string): boolean {
  return (
    StrKey.isValidEd25519PublicKey(value) ||
    StrKey.isValidContract(value) ||
    StrKey.isValidMed25519PublicKey(value)
  );
}

export function isIssuerAddress(value: string): boolean {
  return StrKey.isValidEd25519PublicKey(value);
}
