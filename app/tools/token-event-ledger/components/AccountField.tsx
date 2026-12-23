"use client";

import { copy } from "@/app/tools/token-event-ledger/copy";

interface Props {
  account: string;
  onAccountChange: (value: string) => void;
}

export function AccountField({ account, onAccountChange }: Props) {
  return (
    <div className="space-y-1">
      <label htmlFor="token-event-ledger-account" className="block text-sm font-bold text-[#4e5c73]">
        {copy.accountLabel}
      </label>
      <input
        id="token-event-ledger-account"
        value={account}
        onChange={(event) => onAccountChange(event.target.value)}
        aria-describedby="token-event-ledger-account-help"
        autoComplete="off"
        spellCheck={false}
        className="w-full rounded-md border border-[#cfe0ea] bg-white p-3 font-mono text-xs"
      />
      <p id="token-event-ledger-account-help" className="text-xs text-[#68758a]">
        {copy.accountHelp}
      </p>
    </div>
  );
}
