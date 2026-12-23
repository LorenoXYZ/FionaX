import { copy } from "@/app/tools/signer-review/copy";

export function IncompleteNotice({ reasons }: { reasons: string[] }) {
  return (
    <section aria-labelledby="signer-review-incomplete" className="space-y-2 rounded-lg border border-[#ffc3a8]/80 bg-[#fff2e9] p-4">
      <h2 id="signer-review-incomplete" className="text-sm font-extrabold text-[#9a513f]">
        Incomplete evidence
      </h2>
      <p className="text-sm text-[#4e5c73]">{copy.incomplete}</p>
      <ul className="list-disc space-y-1 pl-5 text-sm text-[#4e5c73]">
        {reasons.map((reason) => (
          <li key={reason}>{reason}</li>
        ))}
      </ul>
    </section>
  );
}
