"use client";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { copy } from "@/app/tools/refund-coverage/copy";
import { SAMPLE_CSV } from "@/app/tools/refund-coverage/sample";
import { MAX_BYTES } from "@/app/tools/refund-coverage/lib/input-limits";
interface Props { onSubmit: (raw: string) => void; onReset: () => void; loading: boolean; error?: string }
export function RefundCoverageForm({ onSubmit, onReset, loading, error }: Props) {
  const [value, setValue] = useState("");
  const [fileError, setFileError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const generation = useRef(0);
  function replace(next: string) {
    generation.current++;
    setValue(next);
    setFileError("");
    onReset();
  }
  return <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); onSubmit(value); }}>
    <label htmlFor="refund-csv" className="block text-sm font-semibold">{copy.inputLabel}</label>
    <textarea id="refund-csv" value={value} onChange={(event) => replace(event.target.value)}
      aria-invalid={!!error || !!fileError} aria-describedby="refund-help refund-error"
      rows={9} spellCheck={false} className="w-full rounded-md border border-[#cfe0ea] bg-white p-3 font-mono text-sm"
      placeholder="type,id,payment_id,amount,asset,return_destination,network" />
    <p id="refund-help" className="text-sm text-[#68758a]">{copy.idle}</p>
    {(error || fileError) && <p id="refund-error" role="alert" className="text-sm text-red-700">{error || fileError}</p>}
    <label htmlFor="refund-file" className="block text-sm font-semibold">{copy.fileLabel}</label>
    <input ref={fileRef} id="refund-file" type="file" accept=".csv,text/csv" className="block w-full text-sm"
      onChange={async (event) => {
        const file = event.target.files?.[0];
        if (!file) return;
        const current = ++generation.current;
        onReset();
        setValue("");
        if (file.size > MAX_BYTES) { setFileError(copy.errors.too_large); return; }
        try {
          const text = await file.text();
          if (current === generation.current) { setValue(text); setFileError(""); }
        } catch {
          if (current === generation.current) setFileError(copy.fileReadError);
        }
      }} />
    <div className="flex flex-wrap gap-2">
      <Button type="button" onClick={() => { replace(SAMPLE_CSV); if (fileRef.current) fileRef.current.value = ""; }}>{copy.sample}</Button>
      <Button type="submit" disabled={loading || !!fileError}>{loading ? copy.loading : copy.submit}</Button>
      <Button type="button" onClick={() => { replace(""); if (fileRef.current) fileRef.current.value = ""; }}>{copy.reset}</Button>
    </div>
  </form>;
}
