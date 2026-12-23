import { copy } from "../copy";
import { a11y, sourceAnchor } from "../lib/a11y";
import { formatSignature } from "../lib/format";
import type { DriftResult } from "../types";

export function EventShapesView({ result }: { result: DriftResult }) {
  return (
    <section
      id={a11y.detailId}
      tabIndex={0}
      aria-labelledby={`${a11y.detailId}-title`}
      className="min-w-0 max-w-full space-y-3 rounded-md border border-[#cfe0ea] p-3 outline-none focus-visible:ring-2 focus-visible:ring-[#8edcf4]"
    >
      <h2 id={`${a11y.detailId}-title`} className="text-base font-bold text-[#172033]">
        {copy.detailTitle}
      </h2>
      <p className="break-words text-sm text-[#5d6b82]">{copy.shapesHelp}</p>
      {result.events.length === 0 ? (
        <p className="text-sm text-[#68758a]">{copy.outcome.empty}</p>
      ) : (
        <ul className="space-y-2">
          {result.events.map((event) => (
            <li
              key={event.path}
              id={sourceAnchor(event.path)}
              tabIndex={-1}
              className="min-w-0 max-w-full rounded-md bg-white/80 p-2 text-sm text-[#172033]"
            >
              <p className="break-all font-mono text-xs text-[#68758a]">{event.path}</p>
              <p className="break-all">
                {event.window} · ledger {event.ledger} · {event.id}
              </p>
              <p className="break-all font-mono text-xs">{formatSignature(event.signature)}</p>
              <p className="break-all text-xs text-[#4e5c73]">
                {event.contractId} · {event.family}
              </p>
            </li>
          ))}
        </ul>
      )}
      <div>
        <h3 className="text-sm font-bold text-[#172033]">{copy.exclusionsTitle}</h3>
        {result.exclusions.length === 0 ? (
          <p className="text-sm text-[#68758a]">{copy.noExclusions}</p>
        ) : (
          <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-[#4e5c73]">
            {result.exclusions.map((item) => (
              <li key={item.path}>
                <span className="font-mono">{item.path}</span>: {item.reason}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
