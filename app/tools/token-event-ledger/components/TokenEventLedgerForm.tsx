"use client";

import { Button } from "@/components/ui/Button";
import { copy } from "@/app/tools/token-event-ledger/copy";
import { AccountField } from "@/app/tools/token-event-ledger/components/AccountField";

interface Props {
  value: string;
  account: string;
  loading: boolean;
  error?: string;
  onValueChange: (value: string) => void;
  onAccountChange: (value: string) => void;
  onSubmit: () => void;
  onLoadSample: () => void;
  onReset: () => void;
}

export function TokenEventLedgerForm({
  value,
  account,
  loading,
  error,
  onValueChange,
  onAccountChange,
  onSubmit,
  onLoadSample,
  onReset
}: Props) {
  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <div className="space-y-1">
        <label htmlFor="token-event-ledger-json" className="block text-sm font-bold text-[#4e5c73]">
          {copy.inputLabel}
        </label>
        <textarea
          id="token-event-ledger-json"
          value={value}
          onChange={(event) => onValueChange(event.target.value)}
          aria-describedby={error ? "token-event-ledger-json-help token-event-ledger-json-error" : "token-event-ledger-json-help"}
          aria-invalid={error ? "true" : "false"}
          spellCheck={false}
          autoComplete="off"
          rows={10}
          className="w-full rounded-md border border-[#cfe0ea] bg-white p-3 font-mono text-xs"
        />
        <p id="token-event-ledger-json-help" className="text-xs text-[#68758a]">
          {copy.inputHelp}
        </p>
        {error ? (
          <p id="token-event-ledger-json-error" className="text-sm text-red-700">
            {error}
          </p>
        ) : null}
      </div>
      <AccountField account={account} onAccountChange={onAccountChange} />
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button type="submit" disabled={loading}>
          {loading ? copy.loading : copy.submit}
        </Button>
        <Button type="button" variant="secondary" onClick={onLoadSample}>
          {copy.loadSample}
        </Button>
        <Button type="button" variant="ghost" onClick={onReset}>
          {copy.reset}
        </Button>
      </div>
    </form>
  );
}
