import type { OfferLifecycle } from "@/app/tools/offer-lifetime/types";
import {
  formatAmount,
  formatAmountDelta,
  formatAssetPair,
  formatKind,
  formatPrice,
  formatRemoval,
  formatSourceRef
} from "@/app/tools/offer-lifetime/lib/format";

export function OfferVersionsView({ group }: { group: OfferLifecycle }) {
  return (
    <section aria-labelledby="offer-detail-heading" className="space-y-3">
      <h3 id="offer-detail-heading" className="font-bold">
        Lifecycle detail
      </h3>
      <p className="text-sm break-all">
        Seller {group.seller} · offer {group.offerId}
      </p>
      <p className="text-sm">{formatAssetPair(group.selling, group.buying)}</p>
      <p className="text-sm">
        {group.openingUnknown ? "Unknown opening state." : "Opening creation is present."} {formatRemoval(group.removalCause)}.
      </p>
      <ol className="space-y-2">
        {group.versions.map((version) => (
          <li key={`${group.key}-${version.version}`}>
            <details className="rounded-md border border-[#cfe0ea] p-3" open={version.version === 1}>
              <summary className="cursor-pointer text-sm font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146783]">
                Version {version.version}: {formatKind(version.kind)}
                {version.openingUnknown ? " · unknown opening" : ""}
              </summary>
              <div className="mt-2 space-y-1 text-sm">
                <p>
                  Source{" "}
                  <a href={`#offer-event-row-${version.row}`} className="underline">
                    {formatSourceRef(version.row, version.sourceId)}
                  </a>
                </p>
                <p>{formatAssetPair(version.selling, version.buying)}</p>
                <p>
                  Amount {formatAmount(version.amount)} · change {formatAmountDelta(version.amountDelta)}
                </p>
                <p>
                  Price {formatPrice(version.price, version.priceDecimal)}
                  {version.priceChanged === undefined ? "" : version.priceChanged ? " · price changed" : " · price unchanged"}
                </p>
                {version.notes.map((note) => (
                  <p key={note}>{note}</p>
                ))}
              </div>
            </details>
          </li>
        ))}
      </ol>
      <ul className="list-disc space-y-1 pl-5 text-sm text-[#5d6b82]">
        {group.notes.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>
    </section>
  );
}
