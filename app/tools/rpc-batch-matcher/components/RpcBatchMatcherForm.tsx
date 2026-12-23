"use client";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { copy } from "../copy";
import { sample } from "../lib/sample";
import { MAX_BYTES } from "../lib/input-guards";
import type { RawInput } from "../types";
export function RpcBatchMatcherForm({ onSubmit, onChange }: { onSubmit: (raw: RawInput) => void; onChange: () => void }) {
  const [raw, setRaw] = useState<RawInput>({ requests: "", responses: "" });
  const [fileError, setFileError] = useState("");
  const loadId = useRef(0);
  const setField = (field: keyof RawInput, value: string) => { loadId.current++; setFileError(""); setRaw(current => ({ ...current, [field]: value })); onChange(); };
  const loadFile = async (field: keyof RawInput, file?: File) => {
    if (!file) return;
    const id = ++loadId.current;
    onChange();
    if (file.size > MAX_BYTES) { setFileError(`${field}: local file exceeds 128 KiB.`); return; }
    setFileError("");
    try {
      const text = await file.text();
      if (id === loadId.current) setField(field, text);
    } catch {
      if (id === loadId.current) setFileError(`${field}: could not read this local file.`);
    }
  };
  return <form className="space-y-4" onSubmit={event => { event.preventDefault(); onSubmit(raw); }}>
    <p className="text-sm">Sample: numeric 7 succeeds, string &quot;7&quot; errors, ID 8 is unresolved, one notification has no response, and a null-ID error is uncorrelated. Expected: getHealth 1 success, getLatestLedger 1 error, getFeeStats 1 unresolved, and 1 uncorrelated response.</p>
    <div className="flex flex-wrap gap-3">
      <Button type="button" onClick={() => { loadId.current++; setRaw(sample); setFileError(""); onChange(); }}>{copy.sample}</Button>
      <Button type="button" onClick={() => { loadId.current++; setRaw({ requests: "", responses: "" }); setFileError(""); onChange(); }}>{copy.reset}</Button>
    </div>
    <div><label htmlFor="rpc-requests" className="block text-sm font-bold">{copy.requestLabel}</label>
      <textarea id="rpc-requests" value={raw.requests} onChange={event => setField("requests", event.target.value)} rows={9} spellCheck={false} className="mt-2 w-full rounded-md border border-[#c7d6e8] bg-white p-3 font-mono text-sm" />
      <label htmlFor="rpc-request-file" className="block text-sm">Or load a local request log</label><input id="rpc-request-file" type="file" accept=".json,.jsonl,.txt,application/json,text/plain" onChange={event => { const file = event.currentTarget.files?.[0]; event.currentTarget.value = ""; void loadFile("requests", file); }} className="block max-w-full text-sm" /></div>
    <div><label htmlFor="rpc-responses" className="block text-sm font-bold">{copy.responseLabel}</label>
      <textarea id="rpc-responses" value={raw.responses} onChange={event => setField("responses", event.target.value)} rows={9} spellCheck={false} className="mt-2 w-full rounded-md border border-[#c7d6e8] bg-white p-3 font-mono text-sm" />
      <label htmlFor="rpc-response-file" className="block text-sm">Or load a local response log</label><input id="rpc-response-file" type="file" accept=".json,.jsonl,.txt,application/json,text/plain" onChange={event => { const file = event.currentTarget.files?.[0]; event.currentTarget.value = ""; void loadFile("responses", file); }} className="block max-w-full text-sm" /></div>
    {fileError && <p role="alert" className="text-sm text-red-700">{fileError}</p>}
    <Button type="submit">{copy.submit}</Button>
  </form>;
}
