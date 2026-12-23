# Offer Lifetime Explorer

Paste ordered Horizon effect records and rebuild each seller's offer lifecycle offline. The tool never contacts Horizon, never opens a wallet, and never accepts secret keys.

## Input format

Supported envelopes:

- a JSON array of Horizon effect objects
- a Horizon page with `_embedded.records`
- an array of effect groups `{ seller, offer_id, effects: [...] }` or `{ groups: [...] }`

Offer lifetime rows use `offer_created`, `offer_updated`, `offer_removed` and optional `trade` effects. Other Horizon types are listed as exclusions. Fields may sit on the effect or inside a `details` object. Selling and buying assets may use nested `selling`/`buying` objects or Horizon `selling_asset_*` / `buying_asset_*` fields. Trades may supply `sold_*` and `bought_*` assets.

Amounts are decimal strings with at most seven places and are stored as stroops. Offer IDs are positive signed 64-bit integers, preferably strings. Prices use `price_r: { n, d }` with positive 32-bit parts; a decimal `price` string is accepted as secondary evidence. Public account IDs must be G-addresses. Network identity is preserved from `network` or from a Horizon `_links.self` href when present.

Limits: 256,000 characters, 200 effect rows, 100 groups. Processing stays in memory. Imported text is rendered as text, not HTML.

## Lifecycle rules

Events are indexed by seller and offer ID. Each version retains the asset pair, inheriting it from the previous version when a later row omits the pair. If every indexed event has a Horizon paging token, rows are ordered by that token; otherwise paste order is kept.

The first version is marked as an unknown opening state when the window does not start with `offer_created`. Amount and price changes are recorded against the previous known values. An explicit `offer_removed` closes the window, but the tool never equates that removal with a fill. Trade rows are supporting evidence only.

Invalid JSON, oversized input and secret keys fail at the envelope. Per-row problems report the row and field. A parsed batch with only unrelated effects is an empty result. Missing creation, amount, price or asset-pair evidence is incomplete, not empty.

## Annotated sample

The sample contains two sellers with complete create/amend/retire histories, a third seller whose creation event is missing, and explicit removals that stay unproven as fills. Load the sample, replace it with your own JSON, or reset to clear both the textarea and the previous result.

## Design decisions

Historical Horizon documented offer effects even when later ingest stopped emitting them, so the explorer accepts pasted public records rather than fetching live pages. Exact integers, issuers and network labels are preserved. Keyboard users can move through the summary buttons and native `details`/`summary` version panes on mobile and desktop.
