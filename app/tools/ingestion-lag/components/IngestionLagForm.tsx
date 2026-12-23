"use client";
import { Button } from "@/components/ui/Button";
import { copy } from "../copy";
import { MAX_CHARACTERS } from "../schema";

interface Props {
  raw: string;
  onEdit: (value: string) => void;
  onFile: (file: File) => void;
  onSample: () => void;
  onReset: () => void;
  onSubmit: () => void;
  loading: boolean;
  error?: string;
}
export function IngestionLagForm({ raw, onEdit, onFile, onSample, onReset, onSubmit, loading, error }: Props) {
  return <form onSubmit={(event) => { event.preventDefault(); onSubmit(); }} className="space-y-4">
    <div>
      <label htmlFor="ingestion-json" className="block text-sm font-bold">Horizon and network tip JSON</label>
      <p id="ingestion-help" className="mt-1 text-xs text-[#68758a]">{copy.help}</p>
      <textarea id="ingestion-json" value={raw} onChange={(event) => onEdit(event.target.value)}
        aria-describedby={error ? "ingestion-help ingestion-error" : "ingestion-help"}
        aria-invalid={!!error} maxLength={MAX_CHARACTERS + 1} spellCheck={false} autoComplete="off" rows={12}
        className="mt-2 w-full rounded-md border border-[#cfe0ea] bg-white p-3 font-mono text-xs"
        placeholder={'{"tolerance_seconds":10,"max_gap_seconds":60,"threshold_ledgers":"3","horizon":[],"tip":[]}'} />
      {error && <p id="ingestion-error" role="alert" className="mt-1 text-sm text-red-700">{error}</p>}
    </div>
    <div>
      <label htmlFor="ingestion-file" className="block text-sm font-bold">Or choose a local JSON file</label>
      <input id="ingestion-file" type="file" accept=".json,application/json,text/plain" className="mt-1 block w-full text-sm"
        onChange={(event) => { const file = event.target.files?.[0]; if (file) onFile(file); event.target.value = ""; }} />
    </div>
    <div className="flex flex-wrap gap-3">
      <Button type="submit" disabled={loading}>{loading ? "Comparing…" : "Compare samples"}</Button>
      <Button type="button" onClick={onSample}>Load sample</Button>
      <Button type="button" onClick={onReset}>Reset</Button>
    </div>
  </form>;
}
