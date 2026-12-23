# Contract Event Schema Drift

Compares the shapes of pasted, already-decoded Soroban contract events across two inclusive ledger windows. The tool stays offline: it does not call Horizon or RPC, sign, submit, or persist input.

## Input format

Paste one JSON object:

- `network`: optional `testnet`, `mainnet`, or `futurenet`. Identity is preserved; no network request is made.
- `baseline` and `comparison`: each has `startLedger`, `endLedger`, and `events`.
- Ledger sequences are decimal strings from `1` to `4294967295`. Bounds are inclusive. Units are ledger sequence numbers, not timestamps.
- Each contract event has `ledger`, `contractId`, `topics`, and `data`. Optional `id` is kept as a source reference. Optional `type` defaults to `contract`.

Decoded values use `{ "type", "value" }`. Maps use `entries` (or `value`) of `{ key, value }` pairs. Wide integers and ledgers must be strings so they are never parsed as floats.

## Supported variants

`bool`, `void`, `u32`, `i32`, `u64`, `i64`, `u128`, `i128`, `u256`, `i256`, `timepoint`, `duration`, `bytes`, `string`, `symbol`, `address`, `error`, `vec`, and `map`. Event kinds `system` and `diagnostic` are excluded and listed. Any other type is `unsupported_variant`.

## Shape rules

Type signatures keep topic and data types and drop scalar payload values. Map keys stay part of the shape, so `{amount, from}` matches `{from, amount}` when the keys and value types agree. Vector order and element types stay in the signature: `vec<u32,u32>` versus `vec<i128,i128>` is drift. The first symbol topic names the event family.

## Limits

Processing is bounded before `JSON.parse`: 80,000 characters, 200 events per window, 400 rows total, 8 topics, 8 nested levels, 32 map entries, 32 vector items, and 512 characters per signature. Secret seeds that start with `S` are rejected first and never echoed.

## Outcomes

Invalid input is an error with row or field paths. A valid paste with no remaining contract events is an empty result. An empty comparison window, or a missing baseline, is incomplete evidence. Otherwise the tool reports stable shapes or drift, with representative ledger and event ids.
