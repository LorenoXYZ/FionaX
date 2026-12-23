import { sellerA } from "@/app/tools/offer-lifetime/lib/sample-data";

export const malformedAmountEvent = {
  account: sellerA,
  type: "offer_created",
  offer_id: "101",
  amount: "1.00000001",
  selling_asset_type: "native",
  buying_asset_type: "native"
};

export const secretSeed = `S${"A".repeat(55)}`;

export const mixedEnvelope = [{ effects: [] }, { type: "offer_created" }];
