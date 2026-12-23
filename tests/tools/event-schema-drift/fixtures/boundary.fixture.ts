import { MAX_EVENTS_PER_WINDOW, MAX_INPUT_CHARS, MAX_NESTING } from "@/app/tools/event-schema-drift/lib/limits";
import { contractId } from "./normal.fixture";

export const edgeWindowDocument = {
  network: "futurenet",
  baseline: {
    startLedger: "1",
    endLedger: "1",
    events: [
      {
        id: "edge-b",
        ledger: "1",
        contractId,
        type: "contract",
        topics: [{ type: "symbol", value: "boot" }],
        data: { type: "void", value: null }
      }
    ]
  },
  comparison: {
    startLedger: "4294967295",
    endLedger: "4294967295",
    events: [
      {
        id: "edge-c",
        ledger: "4294967295",
        contractId,
        type: "contract",
        topics: [{ type: "symbol", value: "boot" }],
        data: { type: "void" }
      }
    ]
  }
};

export function oversizedPaste() {
  return "x".repeat(MAX_INPUT_CHARS + 1);
}

export function tooManyEventsDocument() {
  const events = Array.from({ length: MAX_EVENTS_PER_WINDOW + 1 }, (_, index) => ({
    id: `row-${index}`,
    ledger: "10",
    contractId,
    type: "contract",
    topics: [{ type: "symbol", value: "tick" }],
    data: { type: "u32", value: "1" }
  }));
  return {
    network: "testnet",
    baseline: { startLedger: "10", endLedger: "10", events },
    comparison: { startLedger: "11", endLedger: "11", events: [] }
  };
}

export function nestedAtLimit() {
  let data: unknown = { type: "u32", value: "1" };
  for (let depth = 0; depth < MAX_NESTING - 1; depth += 1) {
    data = { type: "vec", value: [data] };
  }
  return {
    network: "testnet",
    baseline: {
      startLedger: "5",
      endLedger: "5",
      events: [{ id: "nest", ledger: "5", contractId, type: "contract", topics: [{ type: "symbol", value: "nest" }], data }]
    },
    comparison: {
      startLedger: "6",
      endLedger: "6",
      events: [{ id: "nest-2", ledger: "6", contractId, type: "contract", topics: [{ type: "symbol", value: "nest" }], data }]
    }
  };
}

export const wideIntegerDocument = {
  network: "mainnet",
  baseline: {
    startLedger: "50",
    endLedger: "50",
    events: [
      {
        id: "wide",
        ledger: "50",
        contractId,
        type: "contract",
        topics: [{ type: "symbol", value: "pay" }],
        data: { type: "i128", value: "170141183460469231731687303715884105727" }
      }
    ]
  },
  comparison: {
    startLedger: "51",
    endLedger: "51",
    events: [
      {
        id: "wide-2",
        ledger: "51",
        contractId,
        type: "contract",
        topics: [{ type: "symbol", value: "pay" }],
        data: { type: "i128", value: "-170141183460469231731687303715884105728" }
      }
    ]
  }
};
