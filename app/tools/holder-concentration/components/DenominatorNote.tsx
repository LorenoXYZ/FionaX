import { copy } from "@/app/tools/holder-concentration/copy";

export function DenominatorNote() {
  return (
    <p className="rounded-md border border-[#cfe0ea] bg-[#f4fbff] p-3 text-sm text-[#4e5c73]" role="note">
      {copy.denominator}
    </p>
  );
}
