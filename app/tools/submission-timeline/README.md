# Transaction Submission Attempt Timeline

Paste a redacted list of Stellar RPC submission and polling responses and rebuild the delay story offline. The tool never calls RPC, never opens a wallet, never signs, and never accepts secret keys.

## Input format

Supported envelopes:

- a JSON array of attempt objects
- `{ "attempts": [ ... ] }` or `{ "responses": [ ... ] }`
- an optional envelope `network` used when a row omits network
- an array of groups `{ network, hash, attempts: [...] }` or `{ groups: [...] }`

Each attempt needs a network, 64-character transaction hash, timestamp, method and status. Fields may sit on a flat row or inside JSON-RPC `request` / `response.result` objects. Hash aliases include `txHash`, `transactionHash` and `transaction_hash`. Timestamp aliases include `observedAt`, `observed_at`, `time` and `created_at`.

Supported methods: `sendTransaction` and `getTransaction` (underscore aliases accepted). Other methods such as `getHealth` are listed as exclusions.

Supported statuses:

- sendTransaction: `PENDING`, `DUPLICATE`, `TRY_AGAIN_LATER`, `ERROR`
- getTransaction: `SUCCESS`, `FAILED`, `NOT_FOUND`

Timestamps may be ISO-8601 with a timezone, 10-digit epoch seconds, or 13-digit epoch milliseconds. Integer milliseconds stay exact. Network identity is preserved as pasted. Hashes are compared in lowercase and displayed in full.

Limits: 256,000 characters, 200 attempt rows, 100 groups, 128-character network labels. Processing stays in memory. Imported text is rendered as text, not HTML.

## Timeline rules

Attempts are grouped by network and transaction hash. Inside each group, rows are ordered by timestamp; equal timestamps keep paste order. The first observed terminal result is the earliest `SUCCESS` or `FAILED` after that ordering. Elapsed time is the exact millisecond gap from the first ordered attempt to that terminal row.

`DUPLICATE` and repeated `NOT_FOUND` responses are not terminal. A group with no `SUCCESS` or `FAILED` is incomplete evidence, not an empty result. Seeing both `SUCCESS` and `FAILED` for the same hash is contradictory status evidence. A send `ERROR` before a later `SUCCESS` is also surfaced.

Invalid JSON, oversized input and secret keys fail at the envelope. Per-row problems report the row and field. A parsed batch with only unrelated methods is an empty result.

## Annotated sample

The sample contains a duplicate submission that later succeeds in 8000 ms, a hash with repeated not-found polls and no terminal result, a mainnet hash with SUCCESS then FAILED, and one excluded health check. Load the sample, replace it with your own JSON, or reset to clear both the textarea and the previous result.

## Design decisions

Support logs are pasted rather than fetched, so delayed submissions can be explained without live RPC or signing. Keyboard users can move through the summary buttons and native `details`/`summary` panes on mobile and desktop.
