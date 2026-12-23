import { creation, hashes, keys } from "./keys.fixture";

/** One-stroop funding, identical timestamps, and a later recreation. */
export const boundaryOperations = [
  creation({
    id: "2001",
    hash: hashes.a,
    createdAt: "2024-02-01T00:00:00Z",
    funder: keys.root,
    account: keys.funderA,
    balance: "0.0000001"
  }),
  creation({
    id: "2002",
    hash: hashes.b,
    createdAt: "2024-02-01T00:00:00Z",
    funder: keys.funderA,
    account: keys.accountB,
    balance: "922337203685.4775807"
  }),
  creation({
    id: "2003",
    hash: hashes.c,
    createdAt: "2024-02-02T00:00:00Z",
    funder: keys.other,
    account: keys.accountB,
    balance: "1.0000000"
  })
];

export const boundaryDocument = {
  network: "testnet",
  account: keys.accountB,
  roots: [keys.root, keys.other],
  operations: boundaryOperations
};
