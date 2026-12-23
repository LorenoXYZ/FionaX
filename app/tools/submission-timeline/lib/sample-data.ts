export const HASH_DUPLICATE =
  "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
export const HASH_PENDING =
  "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb";
export const HASH_CONFLICT =
  "cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc";

export const SAMPLE_ATTEMPTS = [
  {
    id: "a1",
    network: "testnet",
    hash: HASH_DUPLICATE,
    timestamp: "2026-03-01T12:00:00.000Z",
    method: "sendTransaction",
    status: "PENDING"
  },
  {
    id: "a2",
    network: "testnet",
    hash: HASH_DUPLICATE,
    timestamp: "2026-03-01T12:00:02.000Z",
    method: "sendTransaction",
    status: "DUPLICATE"
  },
  {
    id: "a3",
    network: "testnet",
    hash: HASH_DUPLICATE,
    timestamp: "2026-03-01T12:00:03.000Z",
    method: "getTransaction",
    status: "NOT_FOUND"
  },
  {
    id: "a4",
    network: "testnet",
    hash: HASH_DUPLICATE,
    timestamp: "2026-03-01T12:00:08.000Z",
    method: "getTransaction",
    status: "SUCCESS"
  },
  {
    id: "b1",
    network: "testnet",
    hash: HASH_PENDING,
    timestamp: "2026-03-01T12:01:00.000Z",
    method: "sendTransaction",
    status: "PENDING"
  },
  {
    id: "b2",
    network: "testnet",
    hash: HASH_PENDING,
    timestamp: "2026-03-01T12:01:02.000Z",
    method: "getTransaction",
    status: "NOT_FOUND"
  },
  {
    id: "b3",
    network: "testnet",
    hash: HASH_PENDING,
    timestamp: "2026-03-01T12:01:04.000Z",
    method: "getTransaction",
    status: "NOT_FOUND"
  },
  {
    id: "c1",
    network: "mainnet",
    hash: HASH_CONFLICT,
    timestamp: "2026-03-01T12:02:00.000Z",
    method: "sendTransaction",
    status: "PENDING"
  },
  {
    id: "c2",
    network: "mainnet",
    hash: HASH_CONFLICT,
    timestamp: "2026-03-01T12:02:05.000Z",
    method: "getTransaction",
    status: "SUCCESS"
  },
  {
    id: "c3",
    network: "mainnet",
    hash: HASH_CONFLICT,
    timestamp: "2026-03-01T12:02:06.000Z",
    method: "getTransaction",
    status: "FAILED"
  },
  {
    id: "h1",
    network: "testnet",
    timestamp: "2026-03-01T12:02:07.000Z",
    method: "getHealth",
    status: "healthy"
  }
];

export const SAMPLE_EXPECTED = {
  groupCount: 3,
  duplicateSuccessElapsedMs: "8000",
  incompleteGroups: 1,
  contradictionCount: 2,
  exclusions: 1
};
