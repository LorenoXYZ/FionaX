import type { OfferLifetimeErrorCode } from "@/app/tools/offer-lifetime/types";

export const copy = {
  title: "Offer Lifetime Explorer",
  idle: "Paste ordered Horizon offer effects to see when each seller created, amended or retired an offer.",
  loading: "Indexing offer events locally…",
  empty: "Paste a JSON array of Horizon effects, a Horizon _embedded.records page, or effect groups with seller and offer ID. Include offer_created, offer_updated, offer_removed and optional trade rows.",
  emptyResult: "The JSON parsed, but no offer or trade effects remained after exclusions.",
  incomplete: "Some versions are missing a creation event, amount, price or asset pair. Those gaps stay marked as incomplete evidence.",
  errors: {
    invalid_input: "Paste at least one public effect record. Secret keys are rejected.",
    malformed_data: "The JSON or an effect row is malformed. Check the row and field references.",
    unsupported_variant: "Use Horizon offer_created, offer_updated, offer_removed or trade records.",
    too_large: "Limit input to 200 effects, 100 groups and 256,000 characters."
  } satisfies Record<OfferLifetimeErrorCode, string>,
  caveat: "A removal is not treated as a fill. Trade rows are supporting evidence only. Missing creation events leave the opening state unknown.",
  sampleNotes: [
    "Seller A creates offer 101, later amends price and amount, then retires it after a partial trade. The removal stays unproven as a fill.",
    "Seller B creates offer 202 and later removes it with no trade. That retirement is also not labelled a fill.",
    "Seller C first appears on offer 303 with an update, so the opening state is unknown."
  ]
};
