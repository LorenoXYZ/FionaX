"use client";

import { Button } from "@/components/ui/Button";
import { copy } from "../copy";
import { a11y } from "../lib/a11y";

interface Props {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (value: string) => void;
  onLoadSample: () => void;
  onReset: () => void;
  busy: boolean;
  canReset: boolean;
}

export function EventSchemaDriftForm({ value, onChange, onSubmit, onLoadSample, onReset, busy, canReset }: Props) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(value);
      }}
      className="space-y-4"
    >
      <label htmlFor={a11y.inputId} className="block text-sm font-bold text-[#4e5c73]">
        {copy.inputLabel}
      </label>
      <textarea
        id={a11y.inputId}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={12}
        spellCheck={false}
        autoComplete="off"
        aria-describedby={a11y.helpId}
        className="min-h-40 w-full max-w-full rounded-md border border-[#c7d6e8] bg-white/78 px-4 py-3 font-mono text-sm text-[#172033]"
      />
      <p id={a11y.helpId} className="text-sm text-[#68758a]">
        {copy.inputHelp}
      </p>
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        <Button type="submit" disabled={busy}>
          {busy ? copy.loading : copy.submit}
        </Button>
        <Button type="button" variant="secondary" onClick={onLoadSample} disabled={busy}>
          {copy.loadSample}
        </Button>
        <Button type="button" variant="ghost" onClick={onReset} disabled={!canReset && value.length === 0}>
          {copy.reset}
        </Button>
      </div>
    </form>
  );
}
