// Annotated in README.md; the input itself remains valid JSON for direct replacement.
export const sampleInput = JSON.stringify({
  tolerance_seconds: 10,
  max_gap_seconds: 60,
  threshold_ledgers: "3",
  horizon: [
    { network: "testnet", observed_at: "2026-01-01T00:00:00Z", history_latest_ledger: "100" },
    { network: "testnet", observed_at: "2026-01-01T00:00:30Z", history_latest_ledger: "101" },
    { network: "testnet", observed_at: "2026-01-01T00:03:00Z", history_latest_ledger: "120" },
    { network: "pubnet", observed_at: "2026-01-01T00:00:00Z", history_latest_ledger: "500" }
  ],
  tip: [
    { network: "testnet", observed_at: "2026-01-01T00:00:02Z", ledger: "105" },
    { network: "testnet", observed_at: "2026-01-01T00:00:31Z", ledger: "107" },
    { network: "testnet", observed_at: "2026-01-01T00:03:02Z", ledger: "118" },
    { network: "pubnet", observed_at: "2026-01-01T00:00:01Z", ledger: "501" }
  ]
}, null, 2);
