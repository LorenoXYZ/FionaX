"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { SampleControls } from "@/app/tools/offer-lifetime/components/SampleControls";
import { annotatedSample } from "@/app/tools/offer-lifetime/sample";

interface Props {
  onSubmit: (raw: string) => void;
  onReset: () => void;
  loading: boolean;
  error?: string;
}

export function OfferLifetimeForm({ onSubmit, onReset, loading, error }: Props) {
  const [value, setValue] = useState("");

  function loadSample() {
    setValue(annotatedSample.json);
    onSubmit(annotatedSample.json);
  }

  function resetAll() {
    setValue("");
    onReset();
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(value);
      }}
      className="space-y-3"
    >
      <SampleControls onLoadSample={loadSample} loading={loading} />
      <label htmlFor="offer-lifetime-json" className="block text-sm font-bold">
        Horizon offer effect JSON
      </label>
      <textarea
        id="offer-lifetime-json"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        aria-describedby="offer-lifetime-help offer-lifetime-error"
        aria-invalid={!!error}
        spellCheck={false}
        autoComplete="off"
        rows={10}
        className="w-full rounded-md border border-[#cfe0ea] bg-white p-3 font-mono text-xs"
        placeholder='[{"type":"offer_created","account":"G...","offer_id":"101",...}]'
      />
      <p id="offer-lifetime-help" className="text-xs text-[#68758a]">
        Local processing only. Maximum 200 records and 256,000 characters. Replace the sample by pasting your own JSON and
        inspecting again. Do not paste a secret key.
      </p>
      {error ? (
        <p id="offer-lifetime-error" className="text-sm text-red-700">
          {error}
        </p>
      ) : (
        <p id="offer-lifetime-error" className="sr-only">
          No validation error.
        </p>
      )}
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button type="submit" disabled={loading}>
          {loading ? "Indexing…" : "Inspect offer lifetimes"}
        </Button>
        <Button type="button" variant="secondary" onClick={resetAll}>
          Reset
        </Button>
      </div>
    </form>
  );
}
