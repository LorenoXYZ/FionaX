import { copy } from "@/app/tools/signer-review/copy";

export function SignerReviewEmptyState() {
  return (
    <div className="space-y-2">
      <p className="text-sm text-[#68758a]">{copy.empty}</p>
      <p className="text-sm text-[#68758a]">{copy.sampleHelp}</p>
    </div>
  );
}
