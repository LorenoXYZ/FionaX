"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { SampleControls } from "@/app/tools/submission-timeline/components/SampleControls";
import { annotatedSample } from "@/app/tools/submission-timeline/sample";

interface Props {
  onSubmit: (raw: string) => void;
  onReset: () => void;
  loading: boolean;
  error?: string;
}

export function SubmissionTimelineForm({ onSubmit, onReset, loading, error }: Props) {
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
      <label htmlFor="submission-timeline-json" className="block text-sm font-bold">
        Redacted RPC attempt JSON
      </label>
      <textarea
        id="submission-timeline-json"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        aria-describedby="submission-timeline-help submission-timeline-error"
        aria-invalid={!!error}
        spellCheck={false}
        autoComplete="off"
        rows={10}
        className="w-full rounded-md border border-[#cfe0ea] bg-white p-3 font-mono text-xs"
        placeholder='[{"network":"testnet","hash":"...","timestamp":"2026-03-01T12:00:00.000Z","method":"sendTransaction","status":"PENDING"}]'
      />
      <p id="submission-timeline-help" className="text-xs text-[#68758a]">
        Local processing only. Maximum 200 records and 256,000 characters. Replace the sample by pasting your own JSON and
        inspecting again. Do not paste a secret key.
      </p>
      {error ? (
        <p id="submission-timeline-error" className="text-sm text-red-700">
          {error}
        </p>
      ) : (
        <p id="submission-timeline-error" className="sr-only">
          No validation error.
        </p>
      )}
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button type="submit" disabled={loading}>
          {loading ? "Grouping…" : "Inspect submission timeline"}
        </Button>
        <Button type="button" variant="secondary" onClick={resetAll}>
          Reset
        </Button>
      </div>
    </form>
  );
}
