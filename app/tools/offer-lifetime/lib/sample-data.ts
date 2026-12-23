export const sellerA = "GAX5HKRU6R5RT4VQ2CXADRTB2DLWKZB2IFZ322NSSWU4C5CHUZN7ZHMX";
export const sellerB = "GCWBJJWU7W3CMIHCHENAVPXY5KNJATSHS5ER7ZVO3ZZ66AVYYBRYSH7M";
export const sellerC = "GDVYVZPJW6SFNGWMBHTBSJH6QV77HBGLAERQIWZFSUHE7T4PRUPI74DH";
export const issuerUSD = "GD2DFHNIBPEQVDSTNXU6FSC7MBFGU7VTQUTPPV5TSLR4WHMS5YNYY4KD";
export const issuerEUR = "GDHTZW3MPQGTSK7PZHAGV4XRKYUCAPBG6CDR2TZELSMF7T3YJ2X67FJ2";

const usd = {
  selling_asset_type: "native",
  buying_asset_type: "credit_alphanum4",
  buying_asset_code: "USD",
  buying_asset_issuer: issuerUSD
};

const usdSell = {
  selling_asset_type: "credit_alphanum4",
  selling_asset_code: "USD",
  selling_asset_issuer: issuerUSD,
  buying_asset_type: "native"
};

export const SAMPLE_EFFECTS = [
  {
    id: "1001-1",
    paging_token: "1001-1",
    account: sellerA,
    type: "offer_created",
    created_at: "2024-01-01T00:00:00Z",
    offer_id: "101",
    amount: "10.0000000",
    price_r: { n: 2, d: 1 },
    ...usd
  },
  {
    id: "1002-1",
    paging_token: "1002-1",
    account: sellerB,
    type: "offer_created",
    created_at: "2024-01-01T00:01:00Z",
    offer_id: "202",
    amount: "5.0000000",
    price_r: { n: 1, d: 2 },
    ...usdSell
  },
  {
    id: "1003-1",
    paging_token: "1003-1",
    account: sellerA,
    type: "offer_updated",
    created_at: "2024-01-01T00:02:00Z",
    offer_id: "101",
    amount: "8.0000000",
    price_r: { n: 3, d: 1 },
    ...usd
  },
  {
    id: "1004-1",
    paging_token: "1004-1",
    account: sellerA,
    seller: sellerA,
    type: "trade",
    created_at: "2024-01-01T00:03:00Z",
    offer_id: "101",
    sold_amount: "3.0000000",
    bought_amount: "9.0000000",
    sold_asset_type: "native",
    bought_asset_type: "credit_alphanum4",
    bought_asset_code: "USD",
    bought_asset_issuer: issuerUSD
  },
  {
    id: "1005-1",
    paging_token: "1005-1",
    account: sellerA,
    type: "offer_removed",
    created_at: "2024-01-01T00:04:00Z",
    offer_id: "101",
    ...usd
  },
  {
    id: "1006-1",
    paging_token: "1006-1",
    account: sellerB,
    type: "offer_removed",
    created_at: "2024-01-01T00:05:00Z",
    offer_id: "202",
    ...usdSell
  },
  {
    id: "1007-1",
    paging_token: "1007-1",
    account: sellerC,
    type: "offer_updated",
    created_at: "2024-01-01T00:06:00Z",
    offer_id: "303",
    amount: "4.0000000",
    price_r: { n: 5, d: 2 },
    selling_asset_type: "credit_alphanum4",
    selling_asset_code: "EUR",
    selling_asset_issuer: issuerEUR,
    buying_asset_type: "native"
  },
  {
    id: "1008-1",
    paging_token: "1008-1",
    account: sellerA,
    type: "account_credited",
    created_at: "2024-01-01T00:07:00Z",
    asset_type: "native",
    amount: "1.0000000"
  }
];

export const SAMPLE_EXPECTED = {
  groupCount: 3,
  unknownOpenings: 1,
  removals: 2,
  fillsClaimed: 0
};
