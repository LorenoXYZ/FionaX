const zeroCharged = {
  min: "0",
  max: "0",
  mode: "0",
  p10: "0",
  p20: "0",
  p30: "0",
  p40: "0",
  p50: "0",
  p60: "0",
  p70: "0",
  p80: "0",
  p90: "0",
  p95: "0",
  p99: "0"
};

const laterCharged = {
  ...zeroCharged,
  p10: "50",
  p50: "80",
  p90: "120"
};

const maxBids = {
  min: "100",
  max: "100",
  mode: "100",
  p10: "100",
  p20: "100",
  p30: "100",
  p40: "100",
  p50: "100",
  p60: "100",
  p70: "100",
  p80: "100",
  p90: "100",
  p95: "100",
  p99: "100"
};

export const zeroBaselineSnapshots = [
  {
    observed_at: "2026-04-01T00:00:00Z",
    last_ledger: "10",
    fee_charged: zeroCharged,
    max_fee: maxBids
  },
  {
    observed_at: "2026-04-02T00:00:00Z",
    last_ledger: "20",
    fee_charged: laterCharged,
    max_fee: maxBids
  }
];

export const repeatedLedgerSnapshots = [
  {
    observed_at: "2026-04-01T00:00:00Z",
    last_ledger: "10",
    fee_charged: zeroCharged,
    max_fee: maxBids
  },
  {
    observed_at: "2026-04-01T01:00:00Z",
    last_ledger: "10",
    fee_charged: laterCharged,
    max_fee: maxBids
  },
  {
    observed_at: "2026-04-02T00:00:00Z",
    last_ledger: "20",
    fee_charged: laterCharged,
    max_fee: maxBids
  }
];

export const singleSnapshotJson = JSON.stringify([
  {
    observed_at: "2026-04-01T00:00:00Z",
    last_ledger: 10,
    fee_charged: zeroCharged,
    max_fee: maxBids
  }
]);

export const emptySnapshotsJson = JSON.stringify({ snapshots: [] });
export const zeroBaselineJson = JSON.stringify({ snapshots: zeroBaselineSnapshots });
export const repeatedLedgerJson = JSON.stringify({ snapshots: repeatedLedgerSnapshots });
