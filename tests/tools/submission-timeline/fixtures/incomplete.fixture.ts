import { HASH_PENDING } from "@/app/tools/submission-timeline/lib/sample-data";

export const repeatedNotFoundAttempts = [
  {
    id: "p1",
    network: "testnet",
    hash: HASH_PENDING,
    timestamp: "2026-03-01T12:01:00.000Z",
    method: "sendTransaction",
    status: "PENDING"
  },
  {
    id: "p2",
    network: "testnet",
    hash: HASH_PENDING,
    timestamp: "2026-03-01T12:01:02.000Z",
    method: "getTransaction",
    status: "NOT_FOUND"
  },
  {
    id: "p3",
    network: "testnet",
    hash: HASH_PENDING,
    timestamp: "2026-03-01T12:01:04.000Z",
    method: "getTransaction",
    status: "NOT_FOUND"
  }
];

export const duplicateThenSuccessAttempts = [
  {
    network: "testnet",
    hash: "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    timestamp: "2026-03-01T12:00:00.000Z",
    method: "sendTransaction",
    status: "PENDING"
  },
  {
    network: "testnet",
    hash: "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    timestamp: "2026-03-01T12:00:02.000Z",
    method: "sendTransaction",
    status: "DUPLICATE"
  },
  {
    network: "testnet",
    hash: "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    timestamp: "2026-03-01T12:00:08.000Z",
    method: "getTransaction",
    status: "SUCCESS"
  }
];
