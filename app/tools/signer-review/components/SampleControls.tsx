import { Button } from "@/components/ui/Button";
import { copy } from "@/app/tools/signer-review/copy";
import { SAMPLE_ANNOTATIONS } from "@/app/tools/signer-review/sample";

interface Props {
  onLoadSample: () => void;
  disabled: boolean;
}

export function SampleControls({ onLoadSample, disabled }: Props) {
  return (
    <div className="space-y-2">
      <Button type="button" variant="secondary" onClick={onLoadSample} disabled={disabled}>
        {copy.loadSample}
      </Button>
      <ul className="list-disc space-y-1 pl-5 text-xs text-[#5d6b82]">
        {SAMPLE_ANNOTATIONS.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>
    </div>
  );
}
