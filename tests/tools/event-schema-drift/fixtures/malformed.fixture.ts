import { Keypair } from "@stellar/stellar-sdk";
import { contractId } from "./normal.fixture";

export const notJson = "{";

export const missingWindows = { network: "testnet" };

export const floatLedger = {
  network: "testnet",
  baseline: { startLedger: 1000, endLedger: "1001", events: [] },
  comparison: { startLedger: "1002", endLedger: "1003", events: [] }
};

export const invertedWindow = {
  network: "testnet",
  baseline: { startLedger: "20", endLedger: "10", events: [] },
  comparison: { startLedger: "21", endLedger: "22", events: [] }
};

export const unknownTypeDocument = {
  network: "testnet",
  baseline: {
    startLedger: "8",
    endLedger: "8",
    events: [
      {
        id: "bad-type",
        ledger: "8",
        contractId,
        type: "contract",
        topics: [{ type: "symbol", value: "x" }],
        data: { type: "scv_ledger_key", value: "nope" }
      }
    ]
  },
  comparison: { startLedger: "9", endLedger: "9", events: [] }
};

export const ledgerOutsideWindow = {
  network: "testnet",
  baseline: {
    startLedger: "8",
    endLedger: "8",
    events: [
      {
        id: "outside",
        ledger: "9",
        contractId,
        type: "contract",
        topics: [{ type: "symbol", value: "x" }],
        data: { type: "u32", value: "1" }
      }
    ]
  },
  comparison: { startLedger: "10", endLedger: "10", events: [] }
};

export function secretPaste() {
  return Keypair.fromRawEd25519Seed(Buffer.alloc(32, 9)).secret();
}

export function jsonNumberAmount() {
  return {
    network: "testnet",
    baseline: {
      startLedger: "8",
      endLedger: "8",
      events: [
        {
          id: "num",
          ledger: "8",
          contractId,
          type: "contract",
          topics: [{ type: "symbol", value: "x" }],
          data: { type: "i128", value: 12 }
        }
      ]
    },
    comparison: { startLedger: "9", endLedger: "9", events: [] }
  };
}
