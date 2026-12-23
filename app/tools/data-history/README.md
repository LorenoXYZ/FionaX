# Account Data Change History

Replay one Stellar `manage_data` key from a pasted snapshot and ordered Horizon operation records. The tool is offline: it does not call Horizon, open a wallet, sign, submit, or send telemetry. Input stays in memory for the current tab.

## Input format

Paste one JSON object:

- `network`: `testnet` or `mainnet` (`public` is accepted as mainnet).
- `networkPassphrase`: optional. When present it must match the network.
- `accountId`: public `G…` account. Secret seeds are rejected.
- `name`: data key, 1 to 64 UTF-8 bytes.
- `snapshot`: `{ "present": false }` or `{ "present": true, "value": "<base64>" }`. An empty string is a zero-byte value. Optional `pagingToken` is a decimal string.
- `records`: Horizon `manage_data` operations, or a Horizon page with `_embedded.records`.
- `historyComplete`: set `false` when the page is truncated.
- `expectedFinal`: optional snapshot used to check the reconstructed value.

Each record should include `id`, `paging_token`, `transaction_hash`, `transaction_successful`, `source_account`, `type`, `name` and `value`. `value: null` deletes the key. `value: ""` stores zero bytes.

## Units and limits

Names and values are measured in bytes after UTF-8 or base64 decoding. Paging tokens, ids and ledgers stay decimal strings so 64-bit integers are not rounded. Processing is bounded to 120,000 characters and 200 records before parsing.

## Outcomes

- Invalid input lists row or field references.
- An empty result means the snapshot is valid and no successful matching write was applied.
- Incomplete evidence means gaps, missing fields, truncated pages, or a successful removal of an absent key.

Only successful writes for the requested account and key are replayed. Failed transactions, other accounts and other names are listed as exclusions. Two operations that share a transaction hash are applied in paging-token order.

## Sample

Load sample fills the form with a synthetic testnet document. The expected replay writes `two`, repeats `two`, deletes the key, then writes `aa` and `bb` in one transaction. Reset clears the paste and the previous result.
