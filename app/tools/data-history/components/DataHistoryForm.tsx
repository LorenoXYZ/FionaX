"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { SAMPLE_JSON } from "../lib/sample";

interface Props {
  onSubmit: (raw: string) => void;
  onReset: () => void;
  loading: boolean;
  invalid: boolean;
}

export function DataHistoryForm({ onSubmit, onReset, loading, invalid }: Props) {
  const [value, setValue] = useState("");

  function resetForm() {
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
      <label htmlFor="data-history-json" className="block text-sm font-bold">
        Snapshot and Horizon records
      </label>
      <textarea
        id="data-history-json"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        aria-describedby="data-history-json-help"
        aria-invalid={invalid}
        spellCheck={false}
        autoComplete="off"
        rows={12}
        className="w-full rounded-md border border-[#cfe0ea] bg-white p-3 font-mono text-xs"
        placeholder='{"network":"testnet","accountId":"G…","name":"config","snapshot":{"present":false},"records":[]}'
      />
      <p id="data-history-json-help" className="text-xs text-[#68758a]">
        Local processing only. Maximum 200 records and 120,000 characters. Do not paste a secret seed.
      </p>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button type="submit" disabled={loading}>
          {loading ? "Replaying…" : "Replay history"}
        </Button>
        <Button type="button" variant="secondary" onClick={() => setValue(SAMPLE_JSON)}>
          Load sample
        </Button>
        <Button type="button" variant="ghost" onClick={resetForm}>
          Reset
        </Button>
      </div>
    </form>
  );
}
