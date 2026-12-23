export const sampleAccount = "GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF";
export const sampleInput = JSON.stringify({
  _links: { self: { href: "https://horizon.stellar.org/accounts/example" } },
  account_id: sampleAccount,
  operations: [{ source_account: sampleAccount, memo: "Example contact" }],
  "note/for~review": "Synthetic note",
  asset_issuer: sampleAccount,
  ledger: "9007199254740993"
}, null, 2).replace('"ledger": "9007199254740993"', '"ledger": 9007199254740993');
export const samplePaths = "/note~1for~0review";
export const sampleExpected = {
  account: "ACCOUNT_1", memo: "[MEMO REDACTED]", selected: "[REDACTED]", ledger: "9007199254740993"
};
