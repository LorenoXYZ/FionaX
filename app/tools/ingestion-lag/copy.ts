export const copy = {
  title: "Horizon Ingestion Lag Timeline",
  idle: "Compare timestamped Horizon history ledgers with your own network tip observations, entirely offline.",
  empty: "Load the annotated sample or paste JSON with horizon and tip arrays. A pair needs the same network and a timestamp difference within tolerance_seconds.",
  loading: "Comparing observations locally…",
  help: "Up to 200 rows per source and 128,000 characters. Use UTC timestamps and decimal ledger strings. No keys, wallets, network requests, or saved data.",
  caveat: "Lag = tip ledger − Horizon history ledger. A negative value means Horizon is ahead of the supplied reference. The reference is user supplied, not independently verified. Episode duration spans observed breach samples only; gaps end an episode."
};
