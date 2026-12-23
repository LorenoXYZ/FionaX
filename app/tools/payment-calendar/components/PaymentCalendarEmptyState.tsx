import { copy } from "../copy";
import { SampleAnnotation } from "./SampleAnnotation";

export function PaymentCalendarEmptyState() {
  return (
    <div className="space-y-4">
      <p className="text-sm text-[#68758a]">{copy.empty}</p>
      <SampleAnnotation />
    </div>
  );
}
