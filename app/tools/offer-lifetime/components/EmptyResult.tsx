import { copy } from "@/app/tools/offer-lifetime/copy";
import type { OfferLifetimeResult } from "@/app/tools/offer-lifetime/types";
import { OfferEventsView } from "@/app/tools/offer-lifetime/components/OfferEventsView";

export function EmptyResult({ result }: { result: OfferLifetimeResult }) {
  return (
    <section aria-label="Empty offer lifetime result" className="space-y-3">
      <h2 className="font-bold">Empty result</h2>
      <p role="status" className="text-sm">
        {copy.emptyResult}
      </p>
      <OfferEventsView result={result} />
    </section>
  );
}
