"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { SampleControls } from "@/app/tools/issuer-journal/components/SampleControls";
import type { FormFields } from "@/app/tools/issuer-journal/schema";
import type { FieldError } from "@/app/tools/issuer-journal/types";

interface Props {
  initialJson?: string;
  onSubmit: (raw: string, fields: FormFields) => void;
  onLoadSample: () => void;
  onReset: () => void;
  loading: boolean;
  fieldErrors?: FieldError[];
}

function errorFor(fieldErrors: FieldError[] | undefined, field: string): string | undefined {
  return fieldErrors?.find((item) => item.field === field)?.message;
}

export function IssuerJournalForm({ initialJson = "", onSubmit, onLoadSample, onReset, loading, fieldErrors }: Props) {
  const [network, setNetwork] = useState("testnet");
  const [assetType, setAssetType] = useState("credit_alphanum4");
  const [assetCode, setAssetCode] = useState("");
  const [assetIssuer, setAssetIssuer] = useState("");
  const [operations, setOperations] = useState(initialJson);
  const operationsError = errorFor(fieldErrors, "operations");
  const issuerError = errorFor(fieldErrors, "asset_issuer");
  const codeError = errorFor(fieldErrors, "asset_code");

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(operations, { network, assetType, assetCode, assetIssuer });
      }}
    >
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="issuer-journal-network" className="block text-sm font-bold">Network</label>
          <select
            id="issuer-journal-network"
            className="mt-1 w-full rounded-md border border-[#cfe0ea] bg-white px-3 py-2 text-sm"
            value={network}
            onChange={(event) => setNetwork(event.target.value)}
          >
            <option value="testnet">testnet</option>
            <option value="mainnet">mainnet</option>
          </select>
        </div>
        <div>
          <label htmlFor="issuer-journal-asset-type" className="block text-sm font-bold">Asset type</label>
          <select
            id="issuer-journal-asset-type"
            className="mt-1 w-full rounded-md border border-[#cfe0ea] bg-white px-3 py-2 text-sm"
            value={assetType}
            onChange={(event) => setAssetType(event.target.value)}
          >
            <option value="credit_alphanum4">credit_alphanum4</option>
            <option value="credit_alphanum12">credit_alphanum12</option>
          </select>
        </div>
        <div>
          <label htmlFor="issuer-journal-asset-code" className="block text-sm font-bold">Asset code</label>
          <input
            id="issuer-journal-asset-code"
            className="mt-1 w-full rounded-md border border-[#cfe0ea] bg-white px-3 py-2 text-sm"
            value={assetCode}
            onChange={(event) => setAssetCode(event.target.value)}
            autoComplete="off"
            spellCheck={false}
            aria-invalid={!!codeError}
            aria-describedby="issuer-journal-asset-code-help"
          />
          <p id="issuer-journal-asset-code-help" className="mt-1 text-xs text-[#68758a]">Used when the pasted JSON does not already name the asset.</p>
          {codeError ? <p className="mt-1 text-sm text-red-700">{codeError}</p> : null}
        </div>
        <div>
          <label htmlFor="issuer-journal-asset-issuer" className="block text-sm font-bold">Asset issuer</label>
          <input
            id="issuer-journal-asset-issuer"
            className="mt-1 w-full rounded-md border border-[#cfe0ea] bg-white px-3 py-2 font-mono text-xs"
            value={assetIssuer}
            onChange={(event) => setAssetIssuer(event.target.value)}
            autoComplete="off"
            spellCheck={false}
            aria-invalid={!!issuerError}
            placeholder="G…"
          />
          {issuerError ? <p className="mt-1 text-sm text-red-700">{issuerError}</p> : null}
        </div>
      </div>
      <div>
        <label htmlFor="issuer-journal-operations" className="block text-sm font-bold">Horizon payment JSON</label>
        <textarea
          id="issuer-journal-operations"
          value={operations}
          onChange={(event) => setOperations(event.target.value)}
          aria-describedby="issuer-journal-operations-help issuer-journal-operations-error"
          aria-invalid={!!operationsError}
          spellCheck={false}
          autoComplete="off"
          rows={10}
          className="mt-1 w-full rounded-md border border-[#cfe0ea] bg-white p-3 font-mono text-xs"
          placeholder='{"network":"testnet","asset_code":"USD","asset_issuer":"G…","operations":[...]}'
        />
        <p id="issuer-journal-operations-help" className="mt-1 text-xs text-[#68758a]">
          Local processing only. Maximum 100 rows and 256,000 characters. Public Horizon data only; secret seeds are rejected.
        </p>
        {operationsError ? <p id="issuer-journal-operations-error" className="mt-1 text-sm text-red-700">{operationsError}</p> : <span id="issuer-journal-operations-error" />}
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button type="submit" disabled={loading}>{loading ? "Journaling…" : "Build journal"}</Button>
      </div>
      <SampleControls onLoadSample={onLoadSample} onReset={onReset} loading={loading} />
    </form>
  );
}
