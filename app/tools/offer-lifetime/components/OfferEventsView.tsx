import type { OfferLifetimeResult } from "@/app/tools/offer-lifetime/types";
import { formatAssetPair, formatKind, formatSourceRef } from "@/app/tools/offer-lifetime/lib/format";

export function OfferEventsView({ result }: { result: OfferLifetimeResult }) {
  return (
    <section aria-labelledby="offer-events-heading" className="space-y-3">
      <h2 id="offer-events-heading" className="font-bold">
        Normalized offer events
      </h2>
      <p className="text-sm text-[#68758a]">
        {result.events.length} indexed offer events from {result.source.replaceAll("_", " ")}
        {result.network ? ` · network ${result.network}` : ""}. Exclusions stay listed so the first step is inspectable.
      </p>
      {result.events.length > 0 ? (
        <ol className="space-y-2">
          {result.events.map((event) => (
            <li
              id={`offer-event-row-${event.row}`}
              key={`${event.row}-${event.offerId}-${event.kind}`}
              className="rounded-md border border-[#cfe0ea] p-3 text-sm break-words"
            >
              <p className="font-bold">
                {formatSourceRef(event.row, event.id)} · {formatKind(event.kind)}
              </p>
              <p>
                Seller {event.seller} · offer {event.offerId}
              </p>
              <p>{formatAssetPair(event.selling, event.buying)}</p>
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-sm">No offer events were indexed.</p>
      )}
      {result.exclusions.length > 0 ? (
        <div>
          <h3 className="text-sm font-bold">Exclusions</h3>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {result.exclusions.map((item) => (
              <li key={`${item.row}-${item.type}`}>
                Row {item.row}
                {item.group ? ` (group ${item.group})` : ""} · {item.type}: {item.reason}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
