export const incompleteFixture = JSON.stringify({
  tolerance_seconds: 10, max_gap_seconds: 60, threshold_ledgers: "3",
  horizon: [
    { network: "testnet", observed_at: "2026-01-01T00:00:00Z", history_latest_ledger: "100" },
    { network: "testnet", observed_at: "2026-01-01T00:00:30Z", history_latest_ledger: "101" }
  ],
  tip: [{ network: "testnet", observed_at: "2026-01-01T00:00:01Z", ledger: "105" }]
});
