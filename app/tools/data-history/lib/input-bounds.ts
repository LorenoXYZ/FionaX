import { MAX_INPUT_CHARS, MAX_RECORDS, type FieldError } from "../types";

/** Reject oversized pastes before JSON parsing or secret scanning of the body. */
export function boundRawInput(raw: string): FieldError | null {
  if (raw.length > MAX_INPUT_CHARS) {
    return {
      code: "too_large",
      field: "input",
      message: `Input is ${raw.length} characters; the limit is ${MAX_INPUT_CHARS}.`
    };
  }
  return null;
}

export function boundRecordCount(count: number): FieldError | null {
  if (count > MAX_RECORDS) {
    return {
      code: "too_large",
      field: "records",
      message: `The document has ${count} records; the limit is ${MAX_RECORDS}.`
    };
  }
  return null;
}
