import { copy } from "../copy";
import { formatEffect, formatLedger, formatPath, shortContract } from "../lib/format";
import type { WalkResult } from "../types";

export function InvocationWalkView({ walk }: { walk: WalkResult }) {
  return (
    <section aria-labelledby="cf-walk-title" className="space-y-3">
      <h2 id="cf-walk-title" className="text-lg font-black text-[#172033]">{copy.detailTitle}</h2>
      <p className="text-sm text-[#68758a]">{copy.walkHelp}</p>
      <p className="text-sm text-[#68758a]">{copy.keyboardHint}</p>
      <ol className="space-y-2">
        {walk.nodes.map((node) => (
          <li key={`${node.invocationId}:${node.nodeIndex}`}>
            <details className="rounded-md border border-[#d7e4ee] bg-white/70 p-3">
              <summary className="cursor-pointer text-sm font-bold text-[#172033] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#146783]">
                {node.invocationId} · {shortContract(node.contractId)}.{node.functionName} · {copy.depthLabel} {node.depth}
              </summary>
              <dl className="mt-2 grid gap-1 text-sm text-[#4e5c73] sm:grid-cols-2">
                <div>
                  <dt className="font-bold">{copy.sourceLabel}</dt>
                  <dd className="font-mono">{node.invocationId} · {formatLedger(node.ledger)}</dd>
                </div>
                <div>
                  <dt className="font-bold">{copy.parentPathLabel}</dt>
                  <dd>{formatPath(node.parentPath)}</dd>
                </div>
                <div>
                  <dt className="font-bold">{copy.committedLabel}</dt>
                  <dd>{formatEffect(node.effect)}</dd>
                </div>
              </dl>
            </details>
          </li>
        ))}
      </ol>
    </section>
  );
}
