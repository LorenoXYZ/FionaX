import { CoverageDates } from "@/app/tools/signer-review/components/CoverageDates";
import { formatSignerType, shortenKey } from "@/app/tools/signer-review/lib/format";
import type { UsageIndex } from "@/app/tools/signer-review/types";

export function UsageIndexView({ index }: { index: UsageIndex }) {
  return (
    <section aria-labelledby="usage-index-heading" className="space-y-4">
      <div className="space-y-1">
        <h2 id="usage-index-heading" className="text-lg font-black text-[#172033]">
          Normalized inputs
        </h2>
        <CoverageDates coverage={index.coverage} />
        <p className="text-sm text-[#4e5c73]">
          Window {index.window.start} → {index.window.end}
          {index.network ? ` · network ${index.network}` : ""}
        </p>
      </div>
      <ul className="space-y-2 md:hidden">
        {index.signers.map((signer) => (
          <li key={`signer-card-${signer.row}`} className="rounded-lg border border-[#e4eef5] p-3 text-sm">
            <p className="font-bold">signers[{signer.row}]</p>
            <p className="text-xs text-[#5d6b82]">Account</p>
            <p className="break-all font-mono text-xs">{signer.account}</p>
            <p>{formatSignerType(signer.type)}</p>
            <p className="text-xs text-[#5d6b82]">Key</p>
            <p className="break-all font-mono text-xs">{signer.key}</p>
          </li>
        ))}
      </ul>
      <div className="hidden overflow-x-auto md:block">
        <table className="min-w-full text-left text-sm">
          <caption className="mb-2 text-left text-xs font-bold uppercase tracking-wide text-[#5d6b82]">Listed signers</caption>
          <thead>
            <tr>
              <th scope="col" className="px-2 py-1">Row</th>
              <th scope="col" className="px-2 py-1">Account</th>
              <th scope="col" className="px-2 py-1">Type</th>
              <th scope="col" className="px-2 py-1">Key</th>
            </tr>
          </thead>
          <tbody>
            {index.signers.map((signer) => (
              <tr key={`signer-${signer.row}`} className="border-t border-[#e4eef5]">
                <td className="px-2 py-1">signers[{signer.row}]</td>
                <td className="px-2 py-1 font-mono text-xs">{shortenKey(signer.account)}</td>
                <td className="px-2 py-1">{formatSignerType(signer.type)}</td>
                <td className="px-2 py-1 font-mono text-xs">{shortenKey(signer.key)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="space-y-2 md:hidden">
        {index.excluded.length === 0 ? (
          <li className="text-sm text-[#4e5c73]">No observations were excluded.</li>
        ) : (
          index.excluded.map((item) => (
            <li key={`excluded-card-${item.observation.row}`} className="rounded-lg border border-[#e4eef5] p-3 text-sm">
              observations[{item.observation.row}] · {item.reason.replaceAll("_", " ")} · {item.observation.observedAt}
            </li>
          ))
        )}
      </ul>
      <div className="hidden overflow-x-auto md:block">
        <table className="min-w-full text-left text-sm">
          <caption className="mb-2 text-left text-xs font-bold uppercase tracking-wide text-[#5d6b82]">
            Observations excluded from the join
          </caption>
          <thead>
            <tr>
              <th scope="col" className="px-2 py-1">Row</th>
              <th scope="col" className="px-2 py-1">Reason</th>
              <th scope="col" className="px-2 py-1">Observed at</th>
            </tr>
          </thead>
          <tbody>
            {index.excluded.length === 0 ? (
              <tr>
                <td className="px-2 py-1" colSpan={3}>
                  No observations were excluded.
                </td>
              </tr>
            ) : (
              index.excluded.map((item) => (
                <tr key={`excluded-${item.observation.row}`} className="border-t border-[#e4eef5]">
                  <td className="px-2 py-1">observations[{item.observation.row}]</td>
                  <td className="px-2 py-1">{item.reason.replaceAll("_", " ")}</td>
                  <td className="px-2 py-1">{item.observation.observedAt}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
