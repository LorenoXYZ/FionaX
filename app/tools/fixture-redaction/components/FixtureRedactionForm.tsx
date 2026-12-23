"use client";
import { useRef } from "react";
import { Button } from "@/components/ui/Button";
import { copy } from "../copy";
interface Props {
  raw: string; paths: string; onRaw: (value: string) => void; onPaths: (value: string) => void;
  onSubmit: () => void; onSample: () => void; onReset: () => void; onFileError: (message: string) => void;
  inputRef: React.RefObject<HTMLTextAreaElement | null>;
}
export function FixtureRedactionForm({ raw, paths, onRaw, onPaths, onSubmit, onSample, onReset, onFileError, inputRef }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  async function loadFile(file: File | undefined) {
    if (!file) return;
    onRaw("");
    if (file.size > 100_000) { onFileError("File exceeds the 100 KB limit."); return; }
    try { onRaw(await file.text()); } catch { onFileError("Could not read this file. Try a local JSON file or paste its content."); }
    if (fileRef.current) fileRef.current.value = "";
  }
  return <form onSubmit={(event) => { event.preventDefault(); onSubmit(); }} className="space-y-4">
    <div className="flex flex-wrap gap-2">
      <Button type="button" variant="secondary" onClick={onSample}>Load sample</Button>
      <Button type="button" variant="ghost" onClick={onReset}>Reset</Button>
    </div>
    <div>
      <label htmlFor="fixture-json" className="block text-sm font-bold">{copy.inputLabel}</label>
      <textarea ref={inputRef} id="fixture-json" value={raw} onChange={(event) => onRaw(event.target.value)} rows={12} spellCheck={false} className="mt-1 w-full rounded-md border border-[#cfe0ea] bg-white p-3 font-mono text-sm focus-visible:outline-2" placeholder="Paste a Horizon JSON object" aria-describedby="fixture-limit" />
      <p id="fixture-limit" className="text-xs">Up to 100 KB, 3,000 values, 12 nested levels and 500 items per array.</p>
    </div>
    <div>
      <label htmlFor="fixture-file" className="block text-sm font-bold">Or load a local JSON file</label>
      <input ref={fileRef} id="fixture-file" type="file" accept=".json,application/json" onChange={(event) => void loadFile(event.target.files?.[0])} className="mt-1 block w-full text-sm" />
    </div>
    <div>
      <label htmlFor="fixture-fields" className="block text-sm font-bold">{copy.fieldsLabel}</label>
      <textarea id="fixture-fields" value={paths} onChange={(event) => onPaths(event.target.value)} rows={3} spellCheck={false} className="mt-1 w-full rounded-md border border-[#cfe0ea] bg-white p-3 font-mono text-sm focus-visible:outline-2" placeholder="/records/0/note" aria-describedby="fields-help" />
      <p id="fields-help" className="text-xs">Use JSON Pointer paths. Escape / as ~1 and ~ as ~0. At most 30 paths.</p>
    </div>
    <Button type="submit">Preview redactions</Button>
  </form>;
}
