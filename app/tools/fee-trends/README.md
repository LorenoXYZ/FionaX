# Ledger Fee Percentile Trends

Compare dated Horizon `fee_stats` snapshots offline. Charged fees (`fee_charged`) and maximum bids (`max_fee`, or the `max_bid` alias) stay in separate series. Each percentile is tracked on its own. The tool never averages percentiles into a synthetic network percentile.

## Input format

Paste one of these JSON shapes:

- an array of snapshot objects
- `{ "snapshots": [ ... ] }`
- `{ "fee_stats": [ ... ] }`
- one Horizon `fee_stats` object that also includes `observed_at`

Each snapshot needs `observed_at` (or `closed_at` / `captured_at`) as ISO-8601, `last_ledger` as a positive integer, and `fee_charged` and/or `max_fee`. Nested `fee_stats` on a dated wrapper is accepted. Optional fields: `last_ledger_base_fee`, `ledger_capacity_usage` (decimal string), `network` or `network_passphrase`. Optional `interval.from` / `interval.to` may be ISO dates or ledger numbers.

## Units and limits

Fee fields are integer stroops. JSON numbers are accepted only when they are safe non-negative integers; otherwise use digit strings. Values are kept as `BigInt`. Ledger numbers stay strings. Maximum paste size is 256,000 characters and 100 snapshots. Processing is bounded before `JSON.parse`.

## Behavior

Repeated ledgers keep the first snapshot and list later rows as exclusions. A selected interval drops snapshots outside the date or ledger range. Missing percentiles stay missing. Absolute change is end minus start for that series and percentile. A zero baseline still reports the absolute change and does not divide by zero. Empty intervals produce an empty result. Missing series or percentiles produce incomplete evidence. Malformed rows fail with `snapshots[i].field` references.

Secret keys are rejected before any other check and are not echoed. Input stays in memory and is rendered as text. There are no network, wallet, signing, or telemetry calls.

Load the annotated sample, replace it with another paste, or Reset to clear the form and any previous result.
