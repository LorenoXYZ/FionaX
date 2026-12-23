# Account Funding Lineage

Trace how a selected Stellar account was funded from pasted public Horizon `create_account` operations. The tool builds a directed graph, keeps every transaction reference, and shows the earliest supported funding path. Cycles and missing ancestors are flagged. It never infers a common owner from a shared funding source.

## Data boundary

Processing is offline. The form accepts pasted JSON only. There is no Horizon fetch, wallet connection, signing, submission, persistence, or telemetry. Secret seeds are rejected before JSON parsing. Imported text is rendered as text.

## Input format

Paste one of:

- a document with `network`, `account`, optional `roots`, optional `network_passphrase`, and `operations`
- an array of Horizon `create_account` operations
- a Horizon page with `_embedded.records`

Each successful row needs `type: "create_account"` or `type_i: 0`, a digit-string `id` or `paging_token`, a 64-character `transaction_hash`, UTC `created_at`, public `funder` or `source_account`, public `account`, and `starting_balance` as a decimal string with at most seven places. Optional issued-asset fields keep the exact code and issuer. Native rows must not include an issuer.

The selected account and network come from the form. If the document repeats them, they must match.

## Units and limits

- Starting balances are converted to integer stroops with `BigInt`.
- Operation identifiers must be strings, or safe integers that can be written without rounding.
- Limits: 128,000 characters, 100 operations, 50 distinct accounts, 20 roots.
- Size and secret checks run before `JSON.parse`.

## Supported outcomes

- **Invalid input**: malformed JSON, bad addresses, row or field errors, secret seeds, or a network mismatch.
- **Empty result**: the paste is valid, but no successful creation funds the selected account.
- **Incomplete evidence**: a path exists, but an ancestor is missing, a cycle or time gap appears, or rows were excluded.

Unsuccessful rows (`transaction_successful: false`) and rows without a success flag are excluded from the graph.

## Path rules

The earliest successful creation of the selected account starts the earliest path. Each ancestor uses the latest creation of that funder at or before the child timestamp. A later `create_account` for the same address is a separate incarnation after a merge. Two accounts funded by one source are reported as a shared funder only.

Declared `roots` stop a path without a missing-ancestor flag.

## Annotated sample

Load sample fills a testnet document:

1. ROOT creates FUNDER_A.
2. FUNDER_A creates ACCOUNT_B, then ACCOUNT_C.
3. ROOT creates OTHER.
4. OTHER recreates ACCOUNT_B after the earlier account would have been merged.
5. One failed create_account row is excluded.

Expected output: earliest path ACCOUNT_B ← FUNDER_A ← ROOT; later recreation ACCOUNT_B ← OTHER ← ROOT; shared funder FUNDER_A for ACCOUNT_B and ACCOUNT_C; no ownership claim. Users can replace the sample and Reset clears both the form and the previous result.

## Adverse case

If FUNDER_A's creation is omitted, the earliest path still shows ACCOUNT_B ← FUNDER_A and flags FUNDER_A as a missing ancestor. That is incomplete evidence, not invalid input.
