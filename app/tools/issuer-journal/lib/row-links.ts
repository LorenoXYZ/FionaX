/** Stable in-page link to an input row in the flows view. */
export function rowHref(index: number): string {
  return `#issuer-journal-row-${index}`;
}

export function rowAnchorId(index: number): string {
  return `issuer-journal-row-${index}`;
}

export function rowLabel(index: number): string {
  return `Input row ${index + 1}`;
}
