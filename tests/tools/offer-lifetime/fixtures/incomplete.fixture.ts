import { sellerC } from "@/app/tools/offer-lifetime/lib/sample-data";

export const missingCreationEvent = {
  account: sellerC,
  type: "offer_updated",
  offer_id: "303",
  amount: "4.0000000",
  selling_asset_type: "native",
  buying_asset_type: "credit_alphanum12",
  buying_asset_code: "EURTOKEN",
  buying_asset_issuer: "GDHTZW3MPQGTSK7PZHAGV4XRKYUCAPBG6CDR2TZELSMF7T3YJ2X67FJ2"
};

export const missingPriceEvent = {
  account: sellerC,
  type: "offer_created",
  offer_id: "404",
  amount: "1.0000000",
  selling_asset_type: "native",
  buying_asset_type: "credit_alphanum12",
  buying_asset_code: "EURTOKEN",
  buying_asset_issuer: "GDHTZW3MPQGTSK7PZHAGV4XRKYUCAPBG6CDR2TZELSMF7T3YJ2X67FJ2"
};
