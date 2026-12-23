# Recurring Payment Calendar

Offline tool that reads a pasted Horizon payment export and builds a calendar of expected outgoing payments.

## Behavior

1. Bound the paste (200,000 characters, 400 records) and reject secret seeds before JSON parsing.
2. Normalize successful `payment`, `path_payment_strict_receive`, and `path_payment_strict_send` rows.
3. Drop duplicate operation ids, keeping the first row.
4. Group remaining payments by recipient, muxed ID, asset issuer, and exact amount.
5. Compare weekly and calendar-month patterns with an explicit 12-hour UTC tolerance.
6. Report skipped weeks or months and label dates after the last observation as estimates.

January 31 continues through leap-year February 29 and non-leap February 28 when both sides fall on the last UTC day of the month. A single payment is a one-off transfer. Two payments are incomplete evidence for recurrence.

## Input format

Accepted JSON shapes:

- a Horizon collection page with `_embedded.records`
- `{ "records": [ ... ] }`
- a raw array of operation records

Optional envelope fields: `network` (`testnet` or `mainnet`), `network_passphrase`, `source_account`, `as_of` (ISO-8601 UTC), and `_links.next` / `_links.self`.

Each payment row should quote `id` and `paging_token` as strings, use an exact decimal `amount` with at most seven places, and include `created_at`, `from`, `to`, `transaction_successful`, `transaction_hash`, and asset identity. Muxed recipients use `to_muxed` and `to_muxed_id`.

Amounts are converted to stroops with integer arithmetic. Asset issuers and network identity are preserved when present.

## Outcomes

- **Invalid input**: empty paste, oversized paste, secret seed, invalid JSON, or an export whose rows cannot be normalized.
- **Empty result**: the export parsed and contained no successful payments.
- **Incomplete evidence**: a next-page link, missing network identity, missing optional fields, excluded malformed rows, or a series with only two payments.
- **Calendar**: at least one successful payment and enough evidence to classify each series.

Validation errors name the row (1-based) or field.

## Sample

Load the annotated sample from the form. Expected output is summarized in the UI: monthly 100 XLM on day 15, weekly 25 USDC with a skipped week, leap-year month-end 50 XLM, a muxed series, one duplicate ignored, and a 1 XLM one-off. Users can replace the sample with their own export. Reset clears the draft, errors, and results.

## Boundaries

Work stays in memory. The tool does not call Horizon, open a wallet, sign, submit, or send telemetry. Imported text is rendered as text, not HTML. Existing dependencies only.

## Design

`lib/payment-series.ts` owns grouping. `lib/calendar-fit.ts` owns pattern comparison. `components/PaymentSeriesView.tsx` shows normalized rows. `components/CalendarFitView.tsx` shows derived findings linked to source rows. Summary and detail tabs are keyboard accessible on small and large screens.
