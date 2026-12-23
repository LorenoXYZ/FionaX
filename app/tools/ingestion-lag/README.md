# Horizon Ingestion Lag Timeline

This tool compares public, timestamped Horizon root snapshots with separately supplied network tip observations. Everything runs in the browser, in memory. It makes no network request, stores nothing, and does not use wallets, signing, telemetry, or submission.

## Input

Paste JSON or select a local JSON file. The top level object requires:

- `horizon`: array of root snapshots with `network`, `observed_at`, and `history_latest_ledger`.
- `tip`: array of supplied reference observations with `network`, `observed_at`, and `ledger`.
- `tolerance_seconds`: integer 0–3600, inclusive. A pair's absolute timestamp difference must be at most this value.
- `max_gap_seconds`: integer 1–86400, inclusive. A longer gap between consecutive paired Horizon timestamps ends an episode.
- `threshold_ledgers`: nonnegative decimal integer, preferably a JSON string. An absolute lag at or above this threshold is a breach.

Timestamps must be ISO 8601 UTC with seconds, optionally up to three fractional digits, and a trailing `Z`. Network names are case sensitive and compared exactly. Ledger values can be JSON strings of up to 30 decimal digits or safe nonnegative JSON integers; strings preserve exact large integers. `history_latest_ledger` is the ingested Horizon history ledger; a root response's `core_latest_ledger` is deliberately not used. Other root fields are ignored, so a copied root object can be placed in `horizon` after adding its observation timestamp and network. The same timestamp may appear on different networks.

The tool checks its 128,000 character limit before JSON parsing and allows at most 200 observations per source. It rejects seed shaped values and fields named `secret`, `secret_key`, `private_key`, `seed_phrase`, or `mnemonic`. Only public observations belong here.

## Matching and episodes

Within each network, observations are sorted by time. Ordered, one-to-one matching maximizes pair count, then minimizes total absolute timestamp difference. Ties prefer pairing and original row order. Unmatched observations are listed with source row references. Signed lag is `tip.ledger - horizon.history_latest_ledger`; a negative number means Horizon is ahead of the supplied reference. The supplied tip is not independently verified.

An episode contains consecutive paired samples on one network whose absolute lags breach the threshold. A nonbreach, an unmatched observation between pairs, or a gap greater than `max_gap_seconds` ends it. Duration is the interval from the first to the last *observed* breaching Horizon timestamp. A single sample has a zero second duration. The tool never extrapolates into a gap, before the first sample, or after the last. Pair timestamp skew does not alter the episode timestamp.

Invalid input gives a field or row reference. Two empty arrays yield an empty result. Any unmatched observation yields incomplete evidence, even when there are no pairs. Editing or loading new input and Reset clear previous findings.

## Annotated sample

Click **Load sample**. The input in `lib/sample.ts` has two networks, four Horizon rows and four reference rows. With tolerance 10 s, gap limit 60 s, and threshold 3 ledgers:

| Network | Horizon row | Tip row | Signed lag | Breach |
| --- | --- | --- | --- | --- |
| testnet | 1 | 1 | +5 | yes |
| testnet | 2 | 2 | +6 | yes |
| testnet | 3 | 3 | −2 | no |
| pubnet | 4 | 4 | +1 | no |

Expected output: four pairs, zero unmatched, and one testnet episode containing two samples over 30 s with peak absolute lag 6. The 150 s interval from testnet row 2 to row 3 is excluded. For an adverse case, change the third tip timestamp to `2026-01-01T00:05:00Z`: both row 3 observations are unmatched, and the result says incomplete evidence. The first episode remains 30 s.

## Verification

`npm run verify:tools -- ingestion-lag`, focused Vitest tests, and `npm run check` cover the slice. The form and result use native labels, buttons, status text, details summaries, and source links that work by keyboard at narrow and wide viewports. No browser test harness is configured in this repository.
