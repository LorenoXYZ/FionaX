import { matchResponses } from "./response-matches";
import type { ParsedInput } from "../types";
export const runRpcBatchMatcher = (input: ParsedInput) => matchResponses(input);
