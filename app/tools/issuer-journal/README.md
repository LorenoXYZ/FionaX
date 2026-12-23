# Asset Issuance and Redemption Journal

Paste a bounded set of public Horizon payment operations for one issued asset. The tool classifies issuer-to-holder payments as gross issues, holder-to-issuer payments as redemptions, and holder-to-holder payments as peer transfers. Gross issues, redemptions and cumulative net movement link back to the input rows.

## Input format

Paste one of:

- an envelope `{ network?, asset_type?, asset_code, asset_issuer, operations: [...] }`
- a Horizon payments page `{ _embedded: { records: [...] } }` together with the asset fields in the form
- a raw array of Horizon payment objects together with the asset fields in the form

Supported row types are `payment`, `path_payment`, `path_payment_strict_send` and `path_payment_strict_receive`. Path payments use destination asset and destination amount. Each counted row needs `id` or `paging_token`, `from`, `to`, `amount`, asset identity and boolean `transaction_successful`.

Amounts are Horizon decimal strings with at most seven places and are converted to exact stroops. Asset issuers and G… accounts are preserved as public StrKey identities. Network is kept when present as `testnet` or `mainnet`; otherwise it is shown as unspecified.

## Limits and safety

Processing is offline. Input stays in memory, is bounded to 100 rows and 256,000 characters before `JSON.parse`, and never uses wallets, signing, submission or telemetry. Secret seeds are rejected. Imported text is rendered as text, not HTML.

Native XLM is unsupported because it has no classic issuer account. Failed payments, mixed issuers, other assets, issuer self-transfers and unsupported operation types are listed as exclusions and omitted from totals.

## Outcomes

- **Invalid input** — JSON, asset identity, secrets or bounds fail before a journal is built. Errors name the field or row.
- **Empty result** — every row was excluded, so there is no classified payment for the selected asset.
- **Incomplete evidence** — one or more rows are missing required fields or are malformed. Totals use only complete successful payments for the selected asset.

Cumulative net movement is issues minus redemptions in the pasted set. It is **not** the asset's total supply: earlier issuance, omitted pages, claimable balances and other operations are outside this bounded journal.

## Sample

Load the annotated sample to fill a testnet USD envelope. Expected output is gross issues `100.0000000`, redemptions `10.0000000` and cumulative net movement `90.0000000`, with two peer transfers totaling `28.0000000`. The sample also includes a failed payment and a mixed-issuer USD payment. Replace the JSON with your own public input, or reset to clear the form and previous results.

Summary and detail views are keyboard accessible on small and large screens through a tab list with arrow keys, Home and End.
