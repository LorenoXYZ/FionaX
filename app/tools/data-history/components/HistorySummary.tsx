import { formatNetworkLabel, formatStoredValue } from "../lib/format";
import type { DataHistoryResult } from "../types";

export function HistorySummary({ result }: { result: DataHistoryResult }) {
  return (
    <section aria-labelledby="data-history-summary" className="space-y-2">
      <h2 id="data-history-summary" tabIndex={0} className="text-base font-bold outline-none focus-visible:ring-2 focus-visible:ring-[#8edcf4]">
        Summary
      </h2>
      <dl className="grid gap-2 text-sm sm:grid-cols-2">
        <div>
          <dt className="font-bold">Network</dt>
          <dd>{formatNetworkLabel(result.network, result.networkPassphrase)}</dd>
        </div>
        <div>
          <dt className="font-bold">Account</dt>
          <dd className="break-all">{result.accountId}</dd>
        </div>
        <div>
          <dt className="font-bold">Key</dt>
          <dd>{result.name} ({result.nameBytes} bytes)</dd>
        </div>
        <div>
          <dt className="font-bold">Final value</dt>
          <dd>{formatStoredValue(result.finalValue)}</dd>
        </div>
        <div>
          <dt className="font-bold">Applied steps</dt>
          <dd>{result.steps.length}</dd>
        </div>
        <div>
          <dt className="font-bold">Gaps</dt>
          <dd>{result.gaps.length}</dd>
        </div>
      </dl>
    </section>
  );
}
