import { copy } from "../copy";
import { SAMPLE_EXPECTED } from "../lib/sample";
import { shortContract } from "../lib/format";

export function ContractFrequencyEmptyState() {
  return (
    <div className="space-y-3 text-sm text-[#68758a]">
      <p>{copy.empty}</p>
      <section aria-labelledby="cf-sample-title" className="rounded-md border border-[#d7e4ee] bg-white/70 p-3">
        <h2 id="cf-sample-title" className="text-sm font-bold text-[#172033]">{copy.sampleTitle}</h2>
        <p className="mt-1">{copy.sampleBody}</p>
        <h3 id="cf-expected-title" className="mt-3 text-sm font-bold text-[#172033]">{copy.expectedTitle}</h3>
        <p className="mt-1">{copy.expectedBody}</p>
        <ul className="mt-2 list-disc pl-5" aria-labelledby="cf-expected-title">
          {SAMPLE_EXPECTED.rows.map((row) => (
            <li key={`${row.contractId}:${row.functionName}`}>
              {shortContract(row.contractId)}.{row.functionName}: {copy.committedLabel} {copy.directLabel} {row.committedDirect}, {copy.nestedLabel} {row.committedNested}; {copy.attemptLabel} {copy.directLabel} {row.attemptDirect}, {copy.nestedLabel} {row.attemptNested}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
