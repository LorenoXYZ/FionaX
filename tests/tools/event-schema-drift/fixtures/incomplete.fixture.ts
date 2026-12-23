import { contractId } from "./normal.fixture";

export const emptyComparisonWindow = {
  network: "testnet",
  baseline: {
    startLedger: "30",
    endLedger: "39",
    events: [
      {
        id: "only-base",
        ledger: "30",
        contractId,
        type: "contract",
        topics: [{ type: "symbol", value: "transfer" }],
        data: { type: "u32", value: "1" }
      }
    ]
  },
  comparison: {
    startLedger: "40",
    endLedger: "49",
    events: []
  }
};

export const emptyBothWindows = {
  network: "testnet",
  baseline: { startLedger: "30", endLedger: "39", events: [] },
  comparison: { startLedger: "40", endLedger: "49", events: [] }
};

export const excludedOnly = {
  network: "testnet",
  baseline: {
    startLedger: "30",
    endLedger: "39",
    events: [
      {
        id: "sys",
        ledger: "30",
        contractId,
        type: "system",
        topics: [{ type: "symbol", value: "fee" }],
        data: { type: "u32", value: "1" }
      }
    ]
  },
  comparison: {
    startLedger: "40",
    endLedger: "49",
    events: []
  }
};

export const missingBaselineEvents = {
  network: "testnet",
  baseline: { startLedger: "30", endLedger: "39", events: [] },
  comparison: {
    startLedger: "40",
    endLedger: "49",
    events: [
      {
        id: "only-cmp",
        ledger: "40",
        contractId,
        type: "contract",
        topics: [{ type: "symbol", value: "transfer" }],
        data: { type: "u32", value: "7" }
      }
    ]
  }
};
