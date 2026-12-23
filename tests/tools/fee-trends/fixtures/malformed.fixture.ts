export const invalidJson = "{not json";

export const negativeFeeJson = JSON.stringify({
  snapshots: [
    {
      observed_at: "2026-03-01T00:00:00Z",
      last_ledger: "1000",
      fee_charged: { p50: "-1" },
      max_fee: { p50: "100" }
    }
  ]
});

export const floatFeeJson = JSON.stringify({
  snapshots: [
    {
      observed_at: "2026-03-01T00:00:00Z",
      last_ledger: "1000",
      fee_charged: { p50: 100.5 },
      max_fee: { p50: "100" }
    }
  ]
});

export const missingLedgerJson = JSON.stringify({
  snapshots: [
    {
      observed_at: "2026-03-01T00:00:00Z",
      fee_charged: { p50: "100" },
      max_fee: { p50: "100" }
    }
  ]
});

export const unsupportedRootJson = JSON.stringify({ hello: "world" });

export const secretSeed = `S${"A".repeat(55)}`;
export const secretJson = `${secretSeed}`;
