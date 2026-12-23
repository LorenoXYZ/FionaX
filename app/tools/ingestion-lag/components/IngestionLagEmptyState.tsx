import { copy } from "../copy";
export function IngestionLagEmptyState() {
  return <section aria-label="How to start" className="space-y-2 text-sm text-[#68758a]">
    <p>{copy.empty}</p>
    <p>Sample expectation: testnet lags +5 and +6 form a 30 s episode; a later −2 sample stays below threshold. Pubnet has +1. The 150 s gap is never counted.</p>
  </section>;
}
