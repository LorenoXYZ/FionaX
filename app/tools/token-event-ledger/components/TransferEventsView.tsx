import { copy } from "@/app/tools/token-event-ledger/copy";
import { formatDecimals, formatLayout, formatRawUnits } from "@/app/tools/token-event-ledger/lib/format";
import type { ExcludedEvent, NormalizedTransferEvent } from "@/app/tools/token-event-ledger/types";

interface Props {
  events: NormalizedTransferEvent[];
  exclusions: ExcludedEvent[];
}

export function TransferEventsView({ events, exclusions }: Props) {
  return (
    <section className="min-w-0 space-y-3" aria-labelledby="token-events-heading">
      <h3 id="token-events-heading" className="text-lg font-black text-[#172033]">
        {copy.eventsHeading}
      </h3>
      <p className="text-xs text-[#68758a]">{copy.eventsCaption}</p>
      <div className="max-w-full overflow-x-auto" tabIndex={0} role="region" aria-label={copy.eventsScrollLabel}>
        <table className="w-max min-w-full text-left text-sm">
          <caption className="sr-only">{copy.eventsCaption}</caption>
          <thead>
            <tr>
              <th scope="col" className="px-2 py-2">
                {copy.columnIndex}
              </th>
              <th scope="col" className="px-2 py-2">
                {copy.columnEventId}
              </th>
              <th scope="col" className="px-2 py-2">
                {copy.columnContract}
              </th>
              <th scope="col" className="px-2 py-2">
                {copy.columnSender}
              </th>
              <th scope="col" className="px-2 py-2">
                {copy.columnDestination}
              </th>
              <th scope="col" className="px-2 py-2">
                {copy.columnRawUnits}
              </th>
              <th scope="col" className="px-2 py-2">
                {copy.columnDecimals}
              </th>
              <th scope="col" className="px-2 py-2">
                {copy.columnLayout}
              </th>
            </tr>
          </thead>
          <tbody>
            {events.map((event) => (
              <tr key={event.anchorId} id={event.anchorId} tabIndex={-1}>
                <td className="px-2 py-2">{event.sourceIndex}</td>
                <td className="px-2 py-2 font-mono">{event.eventId}</td>
                <td className="px-2 py-2 font-mono">{event.contract}</td>
                <td className="px-2 py-2 font-mono">{event.sender}</td>
                <td className="px-2 py-2 font-mono">{event.destination}</td>
                <td className="whitespace-nowrap px-2 py-2">{formatRawUnits(event.rawUnits)}</td>
                <td className="px-2 py-2">{formatDecimals(event.decimals)}</td>
                <td className="px-2 py-2">{formatLayout(event.layout)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {exclusions.length > 0 ? (
        <div>
          <h4 className="text-sm font-bold text-[#172033]">{copy.exclusionsHeading}</h4>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[#4e5c73]">
            {exclusions.map((exclusion) => (
              <li key={`${exclusion.reason}-${exclusion.sourceIndex}`} id={exclusion.anchorId}>
                {exclusion.detail}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
