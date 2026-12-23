"use client";

import { Button } from "@/components/ui/Button";
import { copy } from "@/app/tools/holder-concentration/copy";
import { MAX_FILE_BYTES } from "@/app/tools/holder-concentration/lib/limits";

interface Props {
  value: string;
  topN: string;
  loading: boolean;
  error?: string;
  onValueChange: (value: string) => void;
  onTopNChange: (value: string) => void;
  onSubmit: () => void;
  onReset: () => void;
  onLoadSample: () => void;
  onFileError: (message: string) => void;
}

export function HolderConcentrationForm({
  value,
  topN,
  loading,
  error,
  onValueChange,
  onTopNChange,
  onSubmit,
  onReset,
  onLoadSample,
  onFileError
}: Props) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
      className="space-y-4"
    >
      <div>
        <label htmlFor="holder-snapshot" className="block text-sm font-bold text-[#172033]">
          {copy.inputLabel}
        </label>
        <textarea
          id="holder-snapshot"
          value={value}
          onChange={(event) => onValueChange(event.target.value)}
          aria-describedby="holder-snapshot-help holder-snapshot-error"
          aria-invalid={Boolean(error)}
          spellCheck={false}
          autoComplete="off"
          rows={12}
          className="mt-2 w-full rounded-md border border-[#cfe0ea] bg-white p-3 font-mono text-xs"
        />
        <p id="holder-snapshot-help" className="mt-2 text-xs text-[#68758a]">
          {copy.inputHelp}
        </p>
        {error ? (
          <p id="holder-snapshot-error" className="mt-2 text-sm text-red-700">
            {error}
          </p>
        ) : (
          <span id="holder-snapshot-error" hidden />
        )}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="holder-topn" className="block text-sm font-bold text-[#172033]">
            {copy.topNLabel}
          </label>
          <input
            id="holder-topn"
            inputMode="numeric"
            value={topN}
            onChange={(event) => onTopNChange(event.target.value)}
            className="mt-2 w-full rounded-md border border-[#cfe0ea] bg-white px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="holder-file" className="block text-sm font-bold text-[#172033]">
            {copy.fileLabel}
          </label>
          <input
            id="holder-file"
            type="file"
            accept="application/json,.json,text/plain"
            className="mt-2 w-full text-sm"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (!file) return;
              if (file.size > MAX_FILE_BYTES) {
                onFileError("The local file is larger than 256,000 bytes.");
                return;
              }
              const reader = new FileReader();
              reader.onload = () => {
                onValueChange(typeof reader.result === "string" ? reader.result : "");
              };
              reader.readAsText(file);
            }}
          />
        </div>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={loading}>
          {loading ? copy.analyzing : copy.analyze}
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
