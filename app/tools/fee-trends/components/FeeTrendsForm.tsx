"use client";

import { Button } from "@/components/ui/Button";
import { copy } from "@/app/tools/fee-trends/copy";
import { IntervalFields } from "@/app/tools/fee-trends/components/IntervalFields";

interface Props {
  value: string;
  intervalFrom: string;
  intervalTo: string;
  loading: boolean;
  error?: string;
  onValueChange: (value: string) => void;
  onIntervalFromChange: (value: string) => void;
  onIntervalToChange: (value: string) => void;
  onSubmit: () => void;
  onLoadSample: () => void;
  onReset: () => void;
}

export function FeeTrendsForm({
  value,
  intervalFrom,
  intervalTo,
  loading,
  error,
  onValueChange,
  onIntervalFromChange,
  onIntervalToChange,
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
        <label htmlFor="fee-trends-json" className="block text-sm font-bold text-[#4e5c73]">
          {copy.inputLabel}
        </label>
        <textarea
          id="fee-trends-json"
          value={value}
          onChange={(event) => onValueChange(event.target.value)}
          aria-describedby="fee-trends-json-help fee-trends-json-error"
          aria-invalid={error ? "true" : "false"}
          spellCheck={false}
          autoComplete="off"
          rows={10}
          className="w-full rounded-md border border-[#cfe0ea] bg-white p-3 font-mono text-xs"
        />
        <p id="fee-trends-json-help" className="text-xs text-[#68758a]">
          {copy.inputHelp}
        </p>
        {error ? (
          <p id="fee-trends-json-error" className="text-sm text-red-700">
            {error}
          </p>
        ) : (
          <p id="fee-trends-json-error" className="sr-only">
            {copy.inputHelp}
          </p>
        )}
      </div>
      <IntervalFields
        intervalFrom={intervalFrom}
        intervalTo={intervalTo}
        onFromChange={onIntervalFromChange}
        onToChange={onIntervalToChange}
      />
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
