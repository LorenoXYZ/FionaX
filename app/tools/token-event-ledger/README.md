# Token Transfer Event Ledger

Builds an account statement from a bounded paste of already-decoded Soroban token transfer events. The tool stays offline: it does not call Horizon or RPC, decode XDR, sign, submit, or persist input.

## Input format

Paste one of these JSON shapes:

- an array of decoded event objects
- `{ "events": [ ... ] }`
- `{ "records": [ ... ] }`
- a getEvents body `{ "events": { "records": [ ... ] } }`

Optional root fields: `account` or `selectedAddress` (G or C), and `network` or `networkPassphrase`. The form address overrides the JSON account when filled.

Each transfer row needs an event ID (`id`, `eventId`, or `event_id`) and a contract (`contractId`, `contract`, or `contract_id`).

## Supported variants

- Flat rows with `from`/`sender`, `to`/`destination`, and `amount`/`units`/`rawUnits`.
- CAP-46 topics `["transfer", from, to]` with i128 `data`.
- Topic and address values may be plain strings or decoded `{ "type", "value" }` objects.
- Amount maps, including `{ "amount": "..." }` and decoded map `entries`.
- CAP-67 topics with a fourth asset topic.
- Muxed `M…` parties are accepted as sender or destination.

`mint`, `burn`, `clawback`, `approve`, `system`, and `diagnostic` rows are excluded and listed. Unsuccessful contract-call events are excluded.

## Units and limits

Raw amounts are non-negative integer token units. JSON numbers are accepted only when they are safe non-negative integers; otherwise use digit strings. Values are kept as strings and `BigInt`. Decimals are optional integers from 0 to 38. Missing decimals are never filled in; raw units stay available. Processing is bounded before `JSON.parse`: 80,000 characters, 200 events, and 128-character event IDs.

## Behavior

The first row for an event ID is kept. Later rows with the same ID are excluded and not counted twice. A self-transfer for the selected address is listed and excluded from signed movements; it does not invent a +0/−0 net. Movements stay separate per token contract. Unrelated events are excluded from the statement.

Invalid input is an error with row or field paths. A valid paste with no remaining signed movements is an empty result. Missing decimals or other incomplete fields produce incomplete evidence.

Secret keys that start with `S` are rejected before any other check and are not echoed. Input stays in memory and is rendered as text. There are no network, wallet, signing, or telemetry calls.

Load the annotated sample, replace it with another paste, or Reset to clear the form and any previous result.
