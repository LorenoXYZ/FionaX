export const boundaryFixture = JSON.stringify({
  tolerance_seconds: 10, max_gap_seconds: 30, threshold_ledgers: "3",
  horizon: [
    { network: "testnet", observed_at: "2026-01-01T00:00:00Z", history_latest_ledger: "900719925474099312345" },
    { network: "testnet", observed_at: "2026-01-01T00:00:30Z", history_latest_ledger: "900719925474099312346" }
  ],
  tip: [
    { network: "testnet", observed_at: "2026-01-01T00:00:10Z", ledger: "900719925474099312349" },
    { network: "testnet", observed_at: "2026-01-01T00:00:40Z", ledger: "900719925474099312350" }
  ]
});
