import { copy } from "@/app/tools/token-event-ledger/copy";
import type { TokenEventLedgerError } from "@/app/tools/token-event-ledger/types";

export function ValidationIssues({ error }: { error: TokenEventLedgerError }) {
  return (
    <div role="alert" className="space-y-2">
      <p className="text-sm font-bold text-[#9f342d]">{copy.errorTitle}</p>
      <p className="text-sm text-[#9f342d]">
        {copy.errors[error.code]} {error.message}
      </p>
      {error.refs && error.refs.length > 0 ? (
        <p className="text-sm text-[#9f342d]">
          {copy.refsLabel}: {error.refs.join("; ")}
        </p>
      ) : null}
    </div>
  );
}
