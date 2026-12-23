# Stellar Fixture Redaction Preview

This local, offline utility accepts a pasted Horizon JSON object or a local `.json` file. It masks valid Stellar G and M account IDs with stable `ACCOUNT_n` aliases; nonempty `memo`, `memo_text`, `memo_value`, `memo_id`, `memo_hash` and `memo_return` values with `[MEMO REDACTED]`; and additional fields selected by JSON Pointer paths with `[REDACTED]`. Array indexes are zero-based; `/` in a field name is `~1` and `~` is `~0`. No wallet, signing, submission, telemetry or network request is used.

The path report lists each transformed field and its replacement. The download contains only transformed JSON. A missing requested path or zero redactions disables export. Asset issuer and network identity fields are preserved, including when explicitly selected (which produces an error). Integers outside JavaScript's safe range are kept as exact JSON numeric lexemes. Other JSON values retain their JSON type. No units are calculated or converted.

Input is limited to 100 KB before parsing, 3,000 values, 12 nested levels, 500 items per array, 10,000 characters per string, 120 characters per field name, and 30 requested paths. Secret-looking field names and Stellar seeds are rejected. Input and output live only in component memory until reset or navigation. Imported text is rendered as React text. Free text can still contain sensitive details, so users must review the transformed document manually before sharing.

## Annotated example

Load the sample in the form. It contains a repeated account, an operation memo, an escaped field name, an asset issuer, and a ledger ID. The account fields become `ACCOUNT_1`, the memo becomes `[MEMO REDACTED]`, and `/note~1for~0review` becomes `[REDACTED]`. The asset issuer and ledger ID remain intact. Expected transformed fields include `"account_id": "ACCOUNT_1"`, `"source_account": "ACCOUNT_1"`, `"memo": "[MEMO REDACTED]"`, `"note/for~review": "[REDACTED]"`, and `"ledger": 9007199254740993`. Replace the sample with your own JSON or use Reset to clear both the source and preview.
