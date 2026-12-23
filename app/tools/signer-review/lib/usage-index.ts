import { identityKey } from "@/app/tools/signer-review/lib/identity";
import { instantInRange, parseInstant } from "@/app/tools/signer-review/lib/time";
import type {
  CoverageDates,
  ExcludedObservation,
  JoinedSigner,
  NormalizedInput,
  ObservationRecord,
  SignerRecord,
  TimeWindow,
  UsageIndex
} from "@/app/tools/signer-review/types";
import { copy } from "@/app/tools/signer-review/copy";

function ms(iso: string): number {
  return Date.parse(iso);
}

function coverageBounds(coverage: CoverageDates): { startMs: number | null; endMs: number | null } {
  return {
    startMs: coverage.start ? ms(coverage.start) : null,
    endMs: coverage.end ? ms(coverage.end) : null
  };
}

function listedIdentities(signers: SignerRecord[]): Set<string> {
  return new Set(signers.map((signer) => identityKey(signer.account, signer.type, signer.key)));
}

/** Index observations by exact signer key, type, and account inside the selected window. */
export function buildUsageIndex(input: NormalizedInput): UsageIndex {
  const identities = listedIdentities(input.signers);
  const windowStart = ms(input.window.start);
  const windowEnd = ms(input.window.end);
  const bounds = coverageBounds(input.coverage);
  const matchedInWindow: ObservationRecord[] = [];
  const excluded: ExcludedObservation[] = [];

  for (const observation of input.observations) {
    const identity = identityKey(observation.account, observation.type, observation.key);
    const observedMs = ms(observation.observedAt);
    if (!identities.has(identity)) {
      excluded.push({ observation, reason: "unmatched_identity" });
      continue;
    }
    if (bounds.startMs !== null && bounds.endMs !== null && !instantInRange(observedMs, bounds.startMs, bounds.endMs)) {
      excluded.push({ observation, reason: "outside_coverage" });
      continue;
    }
    if (!instantInRange(observedMs, windowStart, windowEnd)) {
      excluded.push({ observation, reason: "outside_window" });
      continue;
    }
    matchedInWindow.push(observation);
  }

  return {
    window: input.window,
    coverage: input.coverage,
    network: input.network,
    signers: input.signers,
    observations: input.observations,
    matchedInWindow,
    excluded
  };
}

function observationsFor(signer: SignerRecord, observations: ObservationRecord[]): ObservationRecord[] {
  const identity = identityKey(signer.account, signer.type, signer.key);
  return observations.filter((observation) => identityKey(observation.account, observation.type, observation.key) === identity);
}

function lastUse(observations: ObservationRecord[]): string | null {
  if (observations.length === 0) return null;
  return observations.reduce((latest, observation) => (observation.observedAt > latest ? observation.observedAt : latest), observations[0].observedAt);
}

function windowCovered(window: TimeWindow, coverage: CoverageDates): boolean {
  if (!coverage.start || !coverage.end) return false;
  return ms(coverage.start) <= ms(window.start) && ms(coverage.end) >= ms(window.end);
}

/** Join each listed signer to in-window observations. Missing data never becomes a removal hint. */
export function joinSigners(input: NormalizedInput, index: UsageIndex): JoinedSigner[] {
  const covered = windowCovered(input.window, input.coverage);
  return input.signers.map((signer) => {
    const matchingObservations = observationsFor(signer, index.matchedInWindow).sort((a, b) => a.observedAt.localeCompare(b.observedAt));
    const lastObservedUse = lastUse(matchingObservations);
    const notes = [copy.noRemoval];
    if (signer.weight === null) notes.push(`signers[${signer.row}].weight is missing.`);
    if (!covered) notes.push("The selected window is not fully covered by the usage export.");
    const evidence = !covered || signer.weight === null ? "incomplete" : lastObservedUse ? "observed" : "unobserved";
    if (evidence === "unobserved") {
      notes.push("No observation matched this exact key, type, and account inside the selected window.");
    }
    return {
      identity: identityKey(signer.account, signer.type, signer.key),
      account: signer.account,
      key: signer.key,
      type: signer.type,
      weight: signer.weight,
      signerRow: signer.row,
      matchingObservations,
      lastObservedUse,
      coverageStart: input.coverage.start,
      coverageEnd: input.coverage.end,
      evidence,
      notes
    };
  });
}

export function windowFromFields(start: string, end: string): { ok: true; window: TimeWindow } | { ok: false; issues: { path: string; message: string }[] } {
  const parsedStart = parseInstant(start, "window.start");
  const parsedEnd = parseInstant(end, "window.end");
  const issues = [];
  if (!parsedStart.ok) issues.push(parsedStart.issue);
  if (!parsedEnd.ok) issues.push(parsedEnd.issue);
  if (parsedStart.ok && parsedEnd.ok && parsedStart.value.ms > parsedEnd.value.ms) {
    issues.push({ path: "window.end", message: "Window end must be on or after window start." });
  }
  if (issues.length > 0 || !parsedStart.ok || !parsedEnd.ok) return { ok: false, issues };
  return { ok: true, window: { start: parsedStart.value.iso, end: parsedEnd.value.iso } };
}
