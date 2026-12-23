import { creation, hashes, keys } from "./keys.fixture";

export const malformedJson = "{not-json";

export const malformedOperations = [
  creation({
    id: "3001",
    hash: hashes.a,
    createdAt: "2024-03-01T00:00:00Z",
    funder: keys.root,
    account: "GNOTAVALIDACCOUNTKEYXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"
  }),
  {
    ...creation({
      id: "3002",
      hash: "xyz",
      createdAt: "not-a-time",
      funder: keys.funderA,
      account: keys.accountB
    }),
    starting_balance: 10
  }
];

export const malformedDocument = {
  network: "testnet",
  account: keys.accountB,
  operations: malformedOperations
};
