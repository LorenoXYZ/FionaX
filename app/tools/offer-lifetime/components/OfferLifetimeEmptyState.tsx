import { copy } from "@/app/tools/offer-lifetime/copy";

export function OfferLifetimeEmptyState() {
  return (
    <div className="space-y-2 text-sm text-[#68758a]">
      <p>{copy.empty}</p>
      <p>Local processing only. Amounts stay in stroops, asset issuers stay intact, and secret keys are rejected.</p>
    </div>
  );
}
