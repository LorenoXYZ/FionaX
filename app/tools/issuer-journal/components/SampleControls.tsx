"use client";

import { Button } from "@/components/ui/Button";
import { copy } from "@/app/tools/issuer-journal/copy";

interface Props {
  onLoadSample: () => void;
  onReset: () => void;
  loading: boolean;
}

export function SampleControls({ onLoadSample, onReset, loading }: Props) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
      <Button type="button" variant="secondary" onClick={onLoadSample} disabled={loading}>
        Load annotated sample
      </Button>
      <Button type="button" variant="ghost" onClick={onReset}>
        Reset
      </Button>
      <p className="text-xs text-[#68758a] sm:basis-full">{copy.sampleHelp}</p>
    </div>
  );
}
