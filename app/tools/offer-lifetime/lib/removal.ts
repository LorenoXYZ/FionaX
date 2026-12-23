import type { OfferEventKind, RemovalCause } from "@/app/tools/offer-lifetime/types";

export function classifyRemoval(kinds: OfferEventKind[], tradeCount: number): { cause: RemovalCause; note: string } {
  const removed = kinds.includes("offer_removed");
  if (!removed) {
    return { cause: "not_removed", note: "No explicit offer_removed effect is present in the supplied records." };
  }
  if (tradeCount > 0) {
    return {
      cause: "removed_cause_unproven",
      note: `${tradeCount} trade effect${tradeCount === 1 ? "" : "s"} recorded. A removal is still not proof that the offer was filled.`
    };
  }
  return {
    cause: "removed_cause_unproven",
    note: "The offer was explicitly removed. Without a trade record the cause stays unknown: cancel, unmatched fill, or another retirement."
  };
}
