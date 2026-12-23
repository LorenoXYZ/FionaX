# Contract Call Frequency Explorer

This tool summarizes a public export of decoded Soroban invocation trees for one selected network. It works offline from pasted JSON only. It does not call Horizon, Soroban RPC, wallets, or signers, and it stores nothing.

## Input format

The paste is a JSON object:

- `network`: `testnet` or `mainnet`. These are the supported variants.
- `invocations`: an array of decoded trees. Each item has:
  - `id`: 1 to 64 letters, digits, dots, underscores, or hyphens.
  - `ledger`: optional decimal integer **string**. Numbers are rejected so ledger identity stays exact.
  - `effect`: `committed`, `attempted`, or `failed`. A missing effect is incomplete evidence.
  - `root`: a node with `contractId` (`C…`), `function` (Soroban name, 1 to 32 characters), optional `children`, and optional `truncated: true`.

Units are invocation counts, not stroops. Depth is the number of parent steps from the root. Direct calls are depth 0. Nested calls are depth greater than 0.

## Limits

Processing is bounded before parsing: 65536 characters, 32 invocations, 64 nodes per tree, 256 walked nodes, 32 children per node, and maximum depth 8. Nodes past those bounds are excluded and reported as incomplete evidence. Secret keys that start with `S` are rejected before any other check and are never echoed back.

## Behavior

The walker retains the parent path for every kept contract and function. Recursion is counted at each visit. The same function name on two contracts is two rows. Attempts (`attempted` and `failed`) are counted separately from committed effects. A truncated subtree keeps the truncated node and marks the rest incomplete.

Users can load the annotated sample, replace it with their own export, and reset. Reset clears the draft and every previous result. Invalid input, an empty result, and incomplete evidence use distinct notices. Validation errors name the row or field. Summary and detail views use native tables and `details`/`summary` controls so they stay keyboard accessible on mobile and desktop.

## Sample expected output

The sample contains a committed swap and an attempted recursive swap.

- vault `transfer`: committed nested 3, attempted nested 1
- router `swap`: committed direct 1, attempted direct 1, attempted nested 1
- minter `mint`: committed nested 1
- minter `transfer`: attempted nested 1

## Design decisions

JSON is parsed only after size and secret checks. Counts use ordinary integers because they are bounded by the walk limits, not Stellar amounts. Imported text is rendered as text. There is no telemetry.
