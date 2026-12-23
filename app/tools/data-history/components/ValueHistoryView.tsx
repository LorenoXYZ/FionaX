import { formatStoredValue } from "../lib/format";
import type { DataHistoryResult } from "../types";

export function ValueHistoryView({ result }: { result: DataHistoryResult }) {
  return (
    <section aria-labelledby="value-history-heading" className="space-y-3">
      <h2 id="value-history-heading" tabIndex={0} className="text-base font-bold outline-none focus-visible:ring-2 focus-visible:ring-[#8edcf4]">
        Value history
      </h2>
      {result.gaps.length ? (
        <div>
          <h3 className="text-sm font-bold">History gaps</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
            {result.gaps.map((gap, index) => (
              <li key={`${gap.message}-${index}`}>
                {gap.row ? `Row ${gap.row}: ` : ""}
                {gap.message}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <ol className="space-y-3">
        {result.steps.map((step, index) => (
          <li key={step.id}>
            <details className="rounded-md border border-[#cfe0ea] bg-white p-3">
              <summary className="cursor-pointer text-sm font-bold">
                Step {index + 1}: {step.operation} at token {step.pagingToken}
              </summary>
              <div className="mt-2 space-y-1 text-sm">
                <p>Previous: {formatStoredValue(step.previous)}</p>
                <p>New: {formatStoredValue(step.next)}</p>
                {step.repeated ? <p>Repeated write of the same bytes.</p> : null}
                {step.absentRemoval ? <p>Removal of an absent key.</p> : null}
                {step.sameTransactionAsPrevious ? <p>Same transaction as the previous step.</p> : null}
                <p>
                  <a className="underline" href={step.sourceHref}>
                    Source row {step.row}
                  </a>
                </p>
              </div>
            </details>
          </li>
        ))}
      </ol>
    </section>
  );
}
