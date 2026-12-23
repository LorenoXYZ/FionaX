# Refund Coverage Tracker

Paste a CSV export or load a local CSV file. The tool stays in memory and makes no network calls, wallet interactions, signing requests, submissions or telemetry. Reset clears input and results; replacing input clears prior results.

## Format

UTF-8 CSV, exact header: `type,id,payment_id,amount,asset,return_destination,network`. Rows may appear in any order. Quoted CSV fields and CRLF are supported. `type` is `payment` or `refund`. Every ID must be unique across both kinds. A payment leaves `payment_id` empty. A refund supplies its original payment ID in `payment_id`; equal amounts do not create a match. `amount` is a positive integer in the export's minor unit (for Stellar assets, stroops, 10^7 per unit), at most 30 digits. Decimal and negative amounts are rejected. `asset`, `return_destination` and `network` are exact, case-sensitive export identifiers. Preserve asset issuer and network in those identifiers; no alias or currency-code-only matching is performed. The sample uses synthetic identifiers, not real accounts.

Maximum input is 64 KiB, at most 200 data rows. Private key and seed markers are rejected before parsing. No imported text is rendered as HTML. A refund is excluded if its reference is unknown, asset, destination or network differs, or applying it would exceed the original amount. Exclusions are listed with source row numbers. Refunds apply in CSV order; if a row would over-refund, the whole row is excluded and later rows may still apply. Invalid CSV has row or field guidance; header-only input is empty; missing or excluded refund evidence is incomplete.

## Annotated example

```csv
type,id,payment_id,amount,asset,return_destination,network
payment,pay-1,,1000,USDC:GISSUER,merchant-A,testnet
refund,ref-1,pay-1,300,USDC:GISSUER,merchant-A,testnet
refund,ref-2,pay-1,200,USDC:GISSUER,merchant-A,testnet
```

Row 2 is the original payment. Rows 3 and 4 explicitly reference it. Expected output: pay-1 applied 500, remaining 500, two refunds, no unapplied rows, complete. To test an adverse case, change row 4 amount to 800: pay-1 applied 300, remaining 700, ref-2 excluded as over-refund, incomplete.

Use the sample button to load the example, replace its text with your own CSV, or reset to clear it. This tool infers coverage only from supplied export rows; it does not prove a refund settled on chain.
