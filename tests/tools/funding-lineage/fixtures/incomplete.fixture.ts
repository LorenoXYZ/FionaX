import { creation, hashes, keys } from "./keys.fixture";

/** ACCOUNT_B is created, but FUNDER_A has no creation record and is not a root. */
export const incompleteOperations = [
  creation({
    id: "4001",
    hash: hashes.b,
    createdAt: "2024-04-02T00:00:00Z",
    funder: keys.funderA,
    account: keys.accountB
  }),
  creation({
    id: "4002",
    hash: hashes.c,
    createdAt: "2024-04-03T00:00:00Z",
    funder: keys.funderA,
    account: keys.accountC
  }),
  creation({
    id: "4003",
    hash: hashes.d,
    createdAt: "2024-04-04T00:00:00Z",
    funder: keys.other,
    account: keys.extra,
    successful: null
  })
];

export const incompleteDocument = {
  network: "testnet",
  account: keys.accountB,
  operations: incompleteOperations
};
