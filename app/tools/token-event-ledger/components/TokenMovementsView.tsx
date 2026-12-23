import { copy } from "@/app/tools/token-event-ledger/copy";
import { formatDecimals, formatDirection, formatRawUnits, formatSignedUnits } from "@/app/tools/token-event-ledger/lib/format";
import type { ContractStatement } from "@/app/tools/token-event-ledger/types";

interface Props {
  statements: ContractStatement[];
}

export function TokenMovementsView({ statements }: Props) {
  return (
    <section className="min-w-0 space-y-4" aria-labelledby="token-movements-heading">
      <h3 id="token-movements-heading" className="text-lg font-black text-[#172033]">
        {copy.movementsHeading}
      </h3>
      <p className="text-xs text-[#68758a]">{copy.movementsCaption}</p>
      {statements.map((statement) => (
        <div key={statement.contract} className="min-w-0 space-y-2">
          <p className="break-all font-mono text-xs text-[#172033]">{statement.contract}</p>
          <p className="text-sm text-[#4e5c73]">
            {copy.columnNet}: {formatSignedUnits(statement.netUnits)} · {copy.columnDecimals}:{" "}
            {formatDecimals(statement.decimals)}
          </p>
          <div className="max-w-full overflow-x-auto" tabIndex={0} role="region" aria-label={copy.movementsScrollLabel}>
            <table className="w-max min-w-full text-left text-sm">
              <caption className="sr-only">{copy.movementsCaption}</caption>
              <thead>
                <tr>
                  <th scope="col" className="px-2 py-2">
                    {copy.columnEventId}
                  </th>
                  <th scope="col" className="px-2 py-2">
                    {copy.columnDirection}
                  </th>
                  <th scope="col" className="px-2 py-2">
                    {copy.columnRawUnits}
                  </th>
                  <th scope="col" className="px-2 py-2">
                    {copy.columnSigned}
                  </th>
                  <th scope="col" className="px-2 py-2">
                    {copy.columnRunning}
                  </th>
                  <th scope="col" className="px-2 py-2">
                    {copy.linkSource}
                  </th>
                </tr>
              </thead>
              <tbody>
                {statement.movements.map((movement) => (
                  <tr key={`${movement.contract}-${movement.eventId}`}>
                    <td className="px-2 py-2 font-mono">{movement.eventId}</td>
                    <td className="px-2 py-2">{formatDirection(movement.direction)}</td>
                    <td className="whitespace-nowrap px-2 py-2">{formatRawUnits(movement.rawUnits)}</td>
                    <td className="whitespace-nowrap px-2 py-2">{formatSignedUnits(movement.signedUnits)}</td>
                    <td className="whitespace-nowrap px-2 py-2">{formatRawUnits(movement.runningUnits)}</td>
                    <td className="px-2 py-2">
                      <a className="underline" href={`#${movement.anchorId}`}>
                        {copy.linkSource}
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </section>
  );
}
