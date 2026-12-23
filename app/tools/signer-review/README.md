# Inactive Signer Review

Compare a pasted public signer list with a separate observed-usage export. The tool is offline: it does not call Horizon, open a wallet, sign, submit, persist input, or send telemetry.

## Input format

Paste one JSON object:

```json
{
  "network": "testnet",
  "coverage": { "start": "2025-12-01T00:00:00Z", "end": "2026-04-01T00:00:00Z" },
  "signers": [
    { "account": "G…", "key": "G…", "type": "ed25519_public_key", "weight": 1 }
  ],
  "observations": [
    { "id": "obs-1", "account": "G…", "key": "G…", "type": "ed25519_public_key", "observed_at": "2026-02-10T12:00:00Z" }
  ]
}
```

Choose an inclusive time window in the form. Units are ISO-8601 timestamps. Date-only values are read as UTC midnight. `observedAt` is accepted as an alias of `observed_at`.

Supported signer types:

- `ed25519_public_key`: public `G…` keys, compared exactly
- `sha256_hash`: 64 hex characters or `X…` strkeys, stored as lowercase hex
- `preauth_tx`: 64 hex characters or `T…` strkeys, stored as lowercase hex
- `ed25519_signed_payload`: `P…` keys, compared exactly

Weights, when present, are integers from 0 to 255. Network identity is preserved as pasted and is not inferred.

## Join and grouping

An observation joins a listed signer only when **account**, **type**, and **key** all match and `observed_at` falls inside the selected window. The same key on two accounts is two identities. Last observed use is the latest matching in-window timestamp. Keys are grouped by that UTC date, with unobserved keys last. Coverage start and end appear on every group, summary row, and detail card.

A key with no observations is reported as unobserved. Missing data is never treated as a reason to remove a signer.

## Result kinds

- Invalid input: empty paste, secret seed, bad window, oversized document, or row/field errors with paths such as `signers[1].key`
- Empty result: valid document whose `signers` array has no rows
- Incomplete evidence: missing coverage dates, missing weights, observations without `observed_at`, or a window that extends past declared coverage
- Complete: every listed signer joined with declared coverage

## Limits

Processing is bounded before parsing: 256,000 characters, then at most 200 signers and 500 observations. Secret seeds matching `S` plus 55 base32 characters are rejected and are not echoed.

## Sample

Load the annotated sample, inspect it, then replace the JSON or reset. Reset clears the paste, window, and previous findings.

Expected sample grouping for window `2026-01-01T00:00:00.000Z` through `2026-03-31T23:59:59.000Z`:

- 2026-03-20: active key on account A
- 2026-02-10: shared key on account A
- 2026-01-05: shared key on account B
- 2026-01-01: master key on account A
- unobserved: unused key and the hash signer whose only observation is outside the window
