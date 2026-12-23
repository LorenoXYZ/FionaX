"use client";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { SampleControls } from "@/app/tools/signer-review/components/SampleControls";
import { copy } from "@/app/tools/signer-review/copy";
import type { WindowFields } from "@/app/tools/signer-review/types";

interface Props {
  document: string;
  window: WindowFields;
  loading: boolean;
  error?: string;
  onDocumentChange: (value: string) => void;
  onWindowChange: (window: WindowFields) => void;
  onSubmit: () => void;
  onReset: () => void;
  onLoadSample: () => void;
}

export function SignerReviewForm({
  document,
  window,
  loading,
  error,
  onDocumentChange,
  onWindowChange,
  onSubmit,
  onReset,
  onLoadSample
}: Props) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
      className="space-y-4"
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="signer-window-start" className="mb-1 block text-sm font-bold">
            Window start
          </label>
          <Input
            id="signer-window-start"
            value={window.start}
            onChange={(event) => onWindowChange({ ...window, start: event.target.value })}
            placeholder="2026-01-01T00:00:00Z"
            autoComplete="off"
            spellCheck={false}
            aria-describedby="signer-window-help"
          />
        </div>
        <div>
          <label htmlFor="signer-window-end" className="mb-1 block text-sm font-bold">
            Window end
          </label>
          <Input
            id="signer-window-end"
            value={window.end}
            onChange={(event) => onWindowChange({ ...window, end: event.target.value })}
            placeholder="2026-03-31T23:59:59Z"
            autoComplete="off"
            spellCheck={false}
          />
        </div>
      </div>
      <p id="signer-window-help" className="text-xs text-[#68758a]">
        Inclusive ISO-8601 bounds. Observations join only inside this window.
      </p>
      <div>
        <label htmlFor="signer-review-json" className="mb-1 block text-sm font-bold">
          Signer list and usage export
        </label>
        <textarea
          id="signer-review-json"
          value={document}
          onChange={(event) => onDocumentChange(event.target.value)}
          aria-describedby="signer-review-json-help signer-review-json-error"
          aria-invalid={Boolean(error)}
          spellCheck={false}
          autoComplete="off"
          rows={12}
          className="w-full rounded-md border border-[#cfe0ea] bg-white p-3 font-mono text-xs"
          placeholder='{"network":"testnet","coverage":{"start":"...","end":"..."},"signers":[],"observations":[]}'
        />
        <p id="signer-review-json-help" className="mt-1 text-xs text-[#68758a]">
          Local processing only. Maximum 200 signers, 500 observations, and 256,000 characters. Do not paste a secret seed.
        </p>
        {error ? (
          <p id="signer-review-json-error" className="mt-1 text-sm text-red-700">
            {error}
          </p>
        ) : null}
      </div>
      <p className="text-xs text-[#68758a]">{copy.replaceHint}</p>
      <SampleControls onLoadSample={onLoadSample} disabled={loading} />
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button type="submit" disabled={loading}>
          {loading ? copy.inspecting : copy.inspect}
        </Button>
        <Button type="button" variant="secondary" onClick={onReset}>
          {copy.reset}
        </Button>
      </div>
    </form>
  );
}
