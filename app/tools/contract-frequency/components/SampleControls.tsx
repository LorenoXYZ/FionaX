import { Button } from "@/components/ui/Button";
import { copy } from "../copy";

export function SampleControls({
  onLoadSample,
  onReset,
  canReset,
  loading
}: {
  onLoadSample: () => void;
  onReset: () => void;
  canReset: boolean;
  loading: boolean;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <Button type="button" variant="secondary" onClick={onLoadSample} disabled={loading}>
        {copy.loadSample}
      </Button>
      <Button type="button" variant="ghost" onClick={onReset} disabled={!canReset || loading}>
        {copy.reset}
      </Button>
    </div>
  );
}
