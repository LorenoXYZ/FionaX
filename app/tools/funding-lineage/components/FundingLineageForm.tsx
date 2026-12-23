"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { loadAnnotatedSample } from "../lib/sample";
import type { FormValues } from "../schema";

interface Props {
  onSubmit: (values: FormValues) => void;
  onReset: () => void;
  loading: boolean;
  invalid?: boolean;
  error?: string;
}

const EMPTY: FormValues = { raw: "", account: "", network: "testnet" };

export function FundingLineageForm({ onSubmit, onReset, loading, invalid, error }: Props) {
  const [values, setValues] = useState<FormValues>(EMPTY);

  function reset() {
    setValues(EMPTY);
    onReset();
  }

  function loadSample() {
    const sample = loadAnnotatedSample();
    setValues({ raw: sample.raw, account: sample.account, network: sample.network });
  }

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(values);
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="funding-account" className="block text-sm font-bold">
            Selected account
          </label>
          <input
            id="funding-account"
            value={values.account}
            onChange={(event) => setValues((current) => ({ ...current, account: event.target.value }))}
            autoComplete="off"
            spellCheck={false}
            aria-describedby="funding-account-help"
            className="min-h-11 w-full rounded-md border border-[#cfe0ea] bg-white px-3 py-2 font-mono text-xs"
          />
          <p id="funding-account-help" className="text-xs text-[#68758a]">
            Public G address whose funding path should be traced.
          </p>
        </div>
        <div className="space-y-2">
          <label htmlFor="funding-network" className="block text-sm font-bold">
            Network
          </label>
          <select
            id="funding-network"
            value={values.network}
            onChange={(event) => setValues((current) => ({ ...current, network: event.target.value }))}
            className="min-h-11 w-full rounded-md border border-[#cfe0ea] bg-white px-3 py-2 text-sm"
          >
            <option value="testnet">Testnet</option>
            <option value="mainnet">Mainnet</option>
          </select>
        </div>
      </div>
      <div className="space-y-2">
        <label htmlFor="funding-json" className="block text-sm font-bold">
          Horizon create_account JSON
        </label>
        <textarea
          id="funding-json"
          rows={10}
          value={values.raw}
          onChange={(event) => setValues((current) => ({ ...current, raw: event.target.value }))}
          spellCheck={false}
          autoComplete="off"
          aria-invalid={Boolean(invalid || error)}
          aria-describedby="funding-json-help funding-json-error"
          className="w-full rounded-md border border-[#cfe0ea] bg-white p-3 font-mono text-xs"
        />
        <p id="funding-json-help" className="text-xs text-[#68758a]">
          Local processing only. Maximum 100 operations, 50 accounts, and 128,000 characters. Do not paste a secret seed.
        </p>
        {error ? (
          <p id="funding-json-error" className="text-sm text-red-700">
            {error}
          </p>
        ) : (
          <p id="funding-json-error" className="sr-only">
            No validation error.
          </p>
        )}
      </div>
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={loading}>
          {loading ? "Tracing…" : "Trace funding"}
        </Button>
        <Button type="button" variant="secondary" onClick={loadSample}>
          Load sample
        </Button>
        <Button type="button" variant="ghost" onClick={reset}>
          Reset
        </Button>
      </div>
    </form>
  );
}
