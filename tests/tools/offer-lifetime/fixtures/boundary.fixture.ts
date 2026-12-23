import { issuerUSD, sellerA } from "@/app/tools/offer-lifetime/lib/sample-data";

export const maxOfferEvent = {
  id: "9223372036854775807-1",
  paging_token: "9223372036854775807-1",
  account: sellerA,
  type: "offer_created",
  offer_id: "9223372036854775807",
  amount: "922337203685.4775807",
  price_r: { n: "2147483647", d: "1" },
  selling_asset_type: "native",
  buying_asset_type: "credit_alphanum4",
  buying_asset_code: "USD",
  buying_asset_issuer: issuerUSD
};

export const unorderedTokens = [
  { ...maxOfferEvent, paging_token: "20-2", id: "20-2", offer_id: "9", amount: "2.0000000" },
  { ...maxOfferEvent, paging_token: "20-1", id: "20-1", offer_id: "9", amount: "1.0000000", type: "offer_created" }
];
