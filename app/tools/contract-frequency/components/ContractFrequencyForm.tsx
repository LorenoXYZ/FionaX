"use client";

import { Button } from "@/components/ui/Button";
import { copy } from "../copy";

export function ContractFrequencyForm({
  value,
  onChange,
  onSubmit,
  loading
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (value: string) => void;
  loading: boolean;
}) {
  return (
    <form
      className="space-y-3"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(value);
      }}
    >
      <label htmlFor="contract-frequency-input" className="block text-sm font-bold text-[#29364d]">
        {copy.inputLabel}
      </label>
      <textarea
        id="contract-frequency-input"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={copy.inputPlaceholder}
        spellCheck={false}
        autoComplete="off"
        rows={10}
        aria-describedby="contract-frequency-help"
        className="w-full rounded-md border border-[#cfe0ea] bg-white/80 px-3 py-2 font-mono text-sm text-[#172033] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146783]"
      />
      <p id="contract-frequency-help" className="text-sm text-[#68758a]">{copy.inputHelp}</p>
      <p className="text-sm text-[#68758a]">{copy.replaceHint}</p>
      <Button type="submit" disabled={loading}>{loading ? copy.loading : copy.submit}</Button>
    </form>
  );
}
