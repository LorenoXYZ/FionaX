const sparseCharged = {
  min: "100",
  max: "400",
  mode: "100",
  p10: "100",
  p50: "120",
  p90: "200"
};

const sparseMax = {
  min: "100",
  max: "800",
  mode: "150",
  p50: "180"
};

export const sparseSnapshots = [
  {
    observed_at: "2026-05-01T00:00:00Z",
    last_ledger: "3000",
    fee_charged: sparseCharged,
    max_fee: sparseMax
  },
  {
    observed_at: "2026-05-02T00:00:00Z",
    last_ledger: "4000",
    fee_charged: { ...sparseCharged, p50: "150", p90: "240" }
  }
];

export const incompleteJson = JSON.stringify({ snapshots: sparseSnapshots });
