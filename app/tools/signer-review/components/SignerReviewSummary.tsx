import { CoverageDates } from "@/app/tools/signer-review/components/CoverageDates";
import { formatLastUse, shortenKey } from "@/app/tools/signer-review/lib/format";
import type { SignerReviewResult } from "@/app/tools/signer-review/types";

export function SignerReviewSummary({ result }: { result: SignerReviewResult }) {
  return (
    <section aria-labelledby="signer-review-summary" className="space-y-3">
      <h2 id="signer-review-summary" className="text-lg font-black text-[#172033]">
        Review summary
      </h2>
      <CoverageDates coverage={result.coverage} />
      <p className="text-xs font-bold uppercase tracking-wide text-[#5d6b82]">Every listed signer with coverage dates</p>
      <ul className="space-y-3 md:hidden">
        {result.joined.map((finding) => (
          <li key={finding.identity} className="rounded-lg border border-[#e4eef5] p-3 text-sm">
            <a className="font-bold underline focus:outline-none focus:ring-2 focus:ring-[#8edcf4]" href={`#finding-${finding.signerRow}-title`}>
              signers[{finding.signerRow}]
            </a>
            <p className="mt-1 text-xs text-[#5d6b82]">Account</p>
            <p className="break-all font-mono text-xs">{finding.account}</p>
            <p className="text-xs text-[#5d6b82]">Key</p>
            <p className="break-all font-mono text-xs">{finding.key}</p>
            <p className="mt-1 text-[#4e5c73]">Last use: {formatLastUse(finding.lastObservedUse)}</p>
            <p className="text-xs text-[#4e5c73]">
              Coverage {finding.coverageStart ?? "unknown"} → {finding.coverageEnd ?? "unknown"}
            </p>
          </li>
        ))}
      </ul>
      <div className="hidden overflow-x-auto md:block">
        <table className="min-w-full text-left text-sm">
          <caption className="sr-only">Every listed signer with coverage dates</caption>
          <thead>
            <tr>
              <th scope="col" className="px-2 py-1">Row</th>
              <th scope="col" className="px-2 py-1">Account</th>
              <th scope="col" className="px-2 py-1">Key</th>
              <th scope="col" className="px-2 py-1">Last use</th>
              <th scope="col" className="px-2 py-1">Coverage</th>
            </tr>
          </thead>
          <tbody>
            {result.joined.map((finding) => (
              <tr key={finding.identity} className="border-t border-[#e4eef5]">
                <td className="px-2 py-1">
                  <a className="underline focus:outline-none focus:ring-2 focus:ring-[#8edcf4]" href={`#finding-${finding.signerRow}-title`}>
                    signers[{finding.signerRow}]
                  </a>
                </td>
                <td className="px-2 py-1 font-mono text-xs">{shortenKey(finding.account)}</td>
                <td className="px-2 py-1 font-mono text-xs">{shortenKey(finding.key)}</td>
                <td className="px-2 py-1">{formatLastUse(finding.lastObservedUse)}</td>
                <td className="px-2 py-1 text-xs">
                  {finding.coverageStart ?? "unknown"} → {finding.coverageEnd ?? "unknown"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
