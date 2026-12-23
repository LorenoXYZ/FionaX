import { formatStoredValue } from "../lib/format";
import type { DataHistoryResult } from "../types";

export function DataWritesView({ result }: { result: DataHistoryResult }) {
  return (
    <section aria-labelledby="data-writes-heading" className="space-y-3">
      <h2 id="data-writes-heading" tabIndex={0} className="text-base font-bold outline-none focus-visible:ring-2 focus-visible:ring-[#8edcf4]">
        Normalized writes
      </h2>
      <p className="text-sm text-[#68758a]">Snapshot: {formatStoredValue(result.snapshot)}</p>
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <caption className="sr-only">Successful manage_data writes for this account and key</caption>
          <thead>
            <tr>
              <th scope="col" className="p-2">Row</th>
              <th scope="col" className="p-2">Paging token</th>
              <th scope="col" className="p-2">Operation</th>
              <th scope="col" className="p-2">Value</th>
            </tr>
          </thead>
          <tbody>
            {result.writes.map((write) => (
              <tr key={write.id} id={`source-row-${write.row}`}>
                <td className="p-2">{write.row}</td>
                <td className="p-2 font-mono text-xs">{write.pagingToken}</td>
                <td className="p-2">{write.operation}</td>
                <td className="p-2">{formatStoredValue(write.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {result.exclusions.length ? (
        <div>
          <h3 className="text-sm font-bold">Exclusions</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
            {result.exclusions.map((exclusion) => (
              <li key={`${exclusion.row}-${exclusion.kind}`} id={`source-row-${exclusion.row}`}>
                {exclusion.reason}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
