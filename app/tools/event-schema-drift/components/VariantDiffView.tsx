"use client";

import { copy } from "../copy";
import { a11y, sourceAnchor } from "../lib/a11y";
import { formatLedgerRef, formatSignature } from "../lib/format";
import type { DriftResult } from "../types";

export function VariantDiffView({ result }: { result: DriftResult }) {
  return (
    <section
      id={a11y.diffId}
      tabIndex={0}
      aria-labelledby={`${a11y.diffId}-title`}
      className="min-w-0 max-w-full space-y-3 rounded-md border border-[#cfe0ea] p-3 outline-none focus-visible:ring-2 focus-visible:ring-[#8edcf4]"
    >
      <h2 id={`${a11y.diffId}-title`} className="text-base font-bold text-[#172033]">
        {copy.diffTitle}
      </h2>
      <p className="break-words text-sm text-[#5d6b82]">{copy.diffHelp}</p>
      <p className="break-words text-sm text-[#5d6b82]">{copy.keyboardHint}</p>
      {result.families.length === 0 ? (
        <p className="text-sm text-[#68758a]">{copy.outcome.empty}</p>
      ) : (
        <ul className="space-y-3">
          {result.families.map((family) => (
            <li key={`${family.contractId}:${family.family}`} className="min-w-0 max-w-full rounded-md bg-white/80 p-3">
              <p className="text-sm font-bold text-[#172033]">
                {family.family} · {family.status}
              </p>
              <p className="break-all font-mono text-xs text-[#4e5c73]">{family.contractId}</p>
              {family.added.length > 0 ? (
                <p className="mt-1 text-sm text-[#9a513f]">Added: {family.added.map(formatSignature).join(" · ")}</p>
              ) : null}
              {family.removed.length > 0 ? (
                <p className="text-sm text-[#9a513f]">Removed: {family.removed.map(formatSignature).join(" · ")}</p>
              ) : null}
              <ul className="mt-2 space-y-2">
                {family.variants.map((variant) => (
                  <li key={variant.signature} className="text-sm">
                    <p className="break-all font-mono text-xs">{formatSignature(variant.signature)}</p>
                    <p className="text-xs text-[#68758a]">
                      baseline {variant.countBaseline} · comparison {variant.countComparison}
                    </p>
                    <div className="mt-1 flex flex-col gap-1 sm:flex-row sm:flex-wrap">
                      {variant.refs.map((ref) => (
                        <button
                          key={`${ref.path}:${ref.id}`}
                          type="button"
                          className="min-h-11 max-w-full break-all rounded-md border border-[#c7d6e8] px-3 py-2 text-left text-xs font-bold text-[#146783]"
                          onClick={() => {
                            const node = document.getElementById(sourceAnchor(ref.path));
                            node?.focus();
                            node?.scrollIntoView({ block: "nearest" });
                          }}
                        >
                          {copy.sourceRef}: {formatLedgerRef(ref)}
                        </button>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
