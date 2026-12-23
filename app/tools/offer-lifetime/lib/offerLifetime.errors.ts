import type { FieldError, OfferLifetimeError, OfferLifetimeErrorCode } from "@/app/tools/offer-lifetime/types";

export class OfferLifetimeFailure extends Error {
  constructor(
    public readonly code: OfferLifetimeErrorCode,
    message: string,
    public readonly field?: string
  ) {
    super(message);
  }
}

export function toToolError(error: unknown): OfferLifetimeError {
  if (error instanceof OfferLifetimeFailure) {
    return { code: error.code, message: error.message };
  }
  return { code: "malformed_data", message: "Unable to inspect these effect records. Check the pasted JSON." };
}

export function fieldError(row: number | undefined, field: string | undefined, message: string, group?: number): FieldError {
  return { row, group, field, message };
}
