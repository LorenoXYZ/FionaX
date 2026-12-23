"use client";

import { Button } from "@/components/ui/Button";
import { copy } from "../copy";

interface Props {
  draft: string;
  loading: boolean;
  onDraftChange: (value: string) => void;
  onSubmit: () => void;
  onLoadSample: () => void;
  onReset: () => void;
}

export function PaymentCalendarForm({
  draft,
  loading,
  onDraftChange,
  onSubmit,
  onLoadSample,
  onReset
}: Props) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
      className="space-y-4"
    >
      <label htmlFor="payment-calendar-export" className="block text-sm font-bold">
        {copy.formLabel}
      </label>
      <textarea
        id="payment-calendar-export"
        className="min-h-40 w-full rounded-md border border-[#cfe0ea] bg-white/80 px-3 py-2 font-mono text-xs sm:text-sm"
        value={draft}
        onChange={(event) => onDraftChange(event.target.value)}
        placeholder='{"network":"testnet","_embedded":{"records":[]}}'
        autoComplete="off"
        spellCheck={false}
        aria-describedby="payment-calendar-help"
      />
      <p id="payment-calendar-help" className="text-sm text-[#68758a]">
        {copy.formHint}
      </p>
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        <Button type="submit" disabled={loading}>
          {loading ? copy.analyzing : copy.analyze}
        </Button>
        <Button type="button" variant="secondary" onClick={onLoadSample} disabled={loading}>
          {copy.loadSample}
        </Button>
        <Button type="button" variant="ghost" onClick={onReset}>
          {copy.reset}
        </Button>
      </div>
    </form>
  );
}
