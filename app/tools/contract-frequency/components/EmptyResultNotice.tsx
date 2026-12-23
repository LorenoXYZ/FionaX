import { StatusMessage } from "@/components/ui/StatusMessage";
import { copy } from "../copy";

export function EmptyResultNotice() {
  return (
    <div role="status">
      <StatusMessage type="info" title={copy.emptyResultTitle} description={copy.emptyResultBody} />
    </div>
  );
}
