export const formatLedger = (value: bigint): string => value.toString();
export const formatSignedLedger = (value: bigint): string => value > 0n ? `+${value}` : value.toString();
export const formatSeconds = (value: number): string => `${value.toLocaleString("en-US", { maximumFractionDigits: 3 })} s`;
export const sourceRef = (source: "horizon" | "tip", row: number): string => `${source}[${row}]`;
