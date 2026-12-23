export const SAMPLE_ISSUER = "GDUKMGUGDZQK6YHYA5Z6AY2G4XDSZPSZ3SW5UN3ARVMO6QSRDWP5YLEX";
export const SAMPLE_OTHER_ISSUER = "GCKA6K5PCQ6PNF5RQBF7PQDJWRHO6UOGFMRLK3DYHDOI244V47XKQ4GP";
export const SAMPLE_HOLDER_A = "GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF";
export const SAMPLE_HOLDER_B = "GATEMHCCKCY67ZUCKTROYN24ZYT5GK4EQZ65JJLDHKHRUZI3EUEKMTCH";
export const SAMPLE_HOLDER_C = "GBZXN7PIRZGNMHGA7MUUUF4GWPY5AYPV6LY4UV2GL6VJGIQRXFDNMADI";
export const SAMPLE_HOLDER_D = "GCEZWKCA5VLDNRLN3RPRJMRZOX3Z6G5CHCGSNFHEYVXM3XOJMDS674JZ";
export const SAMPLE_HOLDER_E = "GDQNY3PBOJOKYZSRMK2S7LHHGWZIUISD4QORETLMXEWXBI7KFZZMKTL3";

export const SAMPLE_SNAPSHOT = {
  network: "testnet",
  snapshotAt: "2026-12-01T00:00:00.000Z",
  asset: {
    asset_type: "credit_alphanum4",
    asset_code: "USD",
    asset_issuer: SAMPLE_ISSUER
  },
  complete: true,
  records: [
    {
      account_id: SAMPLE_HOLDER_A,
      asset_type: "credit_alphanum4",
      asset_code: "USD",
      asset_issuer: SAMPLE_ISSUER,
      balance: "40.0000000"
    },
    {
      account_id: SAMPLE_HOLDER_B,
      asset_type: "credit_alphanum4",
      asset_code: "USD",
      asset_issuer: SAMPLE_ISSUER,
      balance: "30.0000000"
    },
    {
      account_id: SAMPLE_HOLDER_C,
      asset_type: "credit_alphanum4",
      asset_code: "USD",
      asset_issuer: SAMPLE_ISSUER,
      balance: "20.0000000"
    },
    {
      account_id: SAMPLE_HOLDER_D,
      asset_type: "credit_alphanum4",
      asset_code: "USD",
      asset_issuer: SAMPLE_ISSUER,
      balance: "10.0000000"
    },
    {
      account_id: SAMPLE_HOLDER_E,
      asset_type: "credit_alphanum4",
      asset_code: "USD",
      asset_issuer: SAMPLE_OTHER_ISSUER,
      balance: "999.0000000"
    }
  ]
};

export const SAMPLE_JSON = JSON.stringify(SAMPLE_SNAPSHOT, null, 2);

export const SAMPLE_EXPECTED = {
  observedTotal: "100.0000000",
  matchingHolders: 4,
  exclusions: 1,
  top1Share: "40.0000%",
  top2Cumulative: "70.0000%",
  notes: [
    "Observed total is 100.0000000 USD from the four matching trustlines.",
    "The 999.0000000 row uses the same code with a different issuer and is excluded.",
    "Top-2 cumulative share is 70.0000% of observed balances only."
  ]
};
