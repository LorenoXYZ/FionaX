# Trustline Holder Concentration

Measures how concentrated one issued Stellar asset is from a dated list of trustline balances. Everything runs offline in the browser tab.

## Input format

Paste JSON or choose a local `.json` file. Two envelopes are accepted:

1. A snapshot object with `network`, `snapshotAt` (or `asOf`), `asset`, and `records`.
2. A Horizon page that also carries those identity fields and `_embedded.records`.

Each record is a trustline row:

- `account_id` or `account`: public G account
- `asset_type` / `type`: `credit_alphanum4` or `credit_alphanum12`
- `asset_code` / `code`
- `asset_issuer` / `issuer`
- `balance`: decimal string with at most seven places

Units are Stellar asset units. Internally every balance is converted to integer stroops with `BigInt`. JavaScript numbers are rejected so large balances stay exact.

Supported networks: `testnet`, `mainnet`, `futurenet`. Network identity is preserved as supplied.

Limits: 256,000 characters, 200 rows, Top-N from 1 to 25 (default 5). Processing is bounded before JSON parse.

## Behavior

Snapshot identity is validated first. Matching holders are grouped by the full asset key `type:code:issuer`. The same code from another issuer is an exclusion and is never added to the target totals.

Distinct accounts are kept once. A later duplicate row is reported and is not counted twice. If the duplicate balance differs, the first observation is kept.

Top-N ranking sorts by balance descending, then by account ID ascending so ties are deterministic. Shares and cumulative percentages use the exact observed total as the denominator. Displayed percents are truncated to four decimal places; the exact fraction is shown beside them.

Incomplete pages (`complete: false`, `_links.next`, or `paging.next`) still produce shares, but the UI marks the evidence incomplete. The denominator remains observed balances only.

Zero observed supply is a warning, not a crash. An empty matching set is a separate empty result. Malformed identity or rows produce field or row references.

Load sample fills the annotated example and measures it. Replace the textarea with your own JSON and submit again to swap results. Reset clears the draft, Top-N and every previous result.

## Data boundaries

- Offline only. No Horizon, wallet, signing, submission or telemetry.
- Secret seeds are rejected before parse and are not echoed.
- Imported text is rendered as React text, never as HTML.
- Shared registries are not edited.

## Design decisions

- Domain modules return structured `{ ok }` results so identity errors and row errors share one path.
- Ranking and share math stay in `lib/holder-ranking.ts` and `lib/share-curve.ts`.
- The panel session reducer is testable without a browser DOM.
