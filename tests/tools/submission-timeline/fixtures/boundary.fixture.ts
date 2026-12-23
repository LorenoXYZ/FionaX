import { HASH_DUPLICATE } from "@/app/tools/submission-timeline/lib/sample-data";

export const tiedTimestampAttempts = [
  {
    id: "tie-2",
    network: "testnet",
    hash: HASH_DUPLICATE,
    timestamp: "2026-03-01T12:00:00.000Z",
    method: "getTransaction",
    status: "NOT_FOUND"
  },
  {
    id: "tie-1",
    network: "testnet",
    hash: HASH_DUPLICATE,
    timestamp: "2026-03-01T12:00:00.000Z",
    method: "sendTransaction",
    status: "PENDING"
  }
];

export const epochMillisecondAttempt = {
  network: "Public Global Stellar Network ; September 2015",
  hash: HASH_DUPLICATE.toUpperCase(),
  timestamp: "1772366400000",
  method: "send_transaction",
  status: "pending"
};

export const nestedRpcAttempt = {
  network: "testnet",
  timestamp: "2026-03-01T12:00:00.000Z",
  request: { method: "getTransaction", params: { hash: HASH_DUPLICATE } },
  response: { id: "poll-1", result: { status: "SUCCESS", hash: HASH_DUPLICATE } }
};
