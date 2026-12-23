import { copy } from "@/app/tools/fee-trends/copy";

interface Props {
  intervalFrom: string;
  intervalTo: string;
  onFromChange: (value: string) => void;
  onToChange: (value: string) => void;
}

export function IntervalFields({ intervalFrom, intervalTo, onFromChange, onToChange }: Props) {
  return (
    <fieldset className="grid gap-3 sm:grid-cols-2">
      <legend className="sr-only">{copy.intervalFromLabel}</legend>
      <div className="space-y-1">
        <label htmlFor="fee-trends-interval-from" className="block text-sm font-bold text-[#4e5c73]">
          {copy.intervalFromLabel}
        </label>
        <input
          id="fee-trends-interval-from"
          value={intervalFrom}
          onChange={(event) => onFromChange(event.target.value)}
          className="w-full rounded-md border border-[#cfe0ea] bg-white/80 px-3 py-2 text-sm"
          autoComplete="off"
          spellCheck={false}
        />
      </div>
      <div className="space-y-1">
        <label htmlFor="fee-trends-interval-to" className="block text-sm font-bold text-[#4e5c73]">
          {copy.intervalToLabel}
        </label>
        <input
          id="fee-trends-interval-to"
          value={intervalTo}
          onChange={(event) => onToChange(event.target.value)}
          className="w-full rounded-md border border-[#cfe0ea] bg-white/80 px-3 py-2 text-sm"
          autoComplete="off"
          spellCheck={false}
        />
      </div>
      <p className="sm:col-span-2 text-xs text-[#68758a]">{copy.intervalHelp}</p>
    </fieldset>
  );
}
