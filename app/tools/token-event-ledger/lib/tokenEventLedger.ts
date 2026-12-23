import { isAccountAddress } from "@/app/tools/token-event-ledger/lib/addresses";
import { outcomeFor } from "@/app/tools/token-event-ledger/lib/outcome";
import { parseTransferEvents } from "@/app/tools/token-event-ledger/lib/transfer-events";
import { TokenEventLedgerFailure } from "@/app/tools/token-event-ledger/lib/tokenEventLedger.errors";
import { computeTokenMovements } from "@/app/tools/token-event-ledger/lib/token-movements";
import { validateTokenEventLedgerInput } from "@/app/tools/token-event-ledger/schema";
import type { TokenEventLedgerRequest, TokenEventLedgerResult } from "@/app/tools/token-event-ledger/types";

function resolveAccount(formAccount: string, jsonAccount: string | null): string {
  const candidate = formAccount.trim() || jsonAccount || "";
  if (!candidate) {
    throw new TokenEventLedgerFailure(
      "invalid_input",
      "Enter a selected G or C address, or include account in the JSON paste.",
      ["account"]
    );
  }
  if (!isAccountAddress(candidate)) {
    throw new TokenEventLedgerFailure("malformed_data", "Selected address must be a valid G or C address.", [
      "account"
    ]);
  }
  return candidate;
}

export function runTokenEventLedger(request: TokenEventLedgerRequest): TokenEventLedgerResult {
  const validated = validateTokenEventLedgerInput(request.raw);
  if (!validated.ok) {
    throw new TokenEventLedgerFailure(validated.error.code, validated.error.message, validated.error.refs ?? []);
  }

  const account = resolveAccount(request.account, validated.parsed.account);
  const parsed = parseTransferEvents(validated.parsed.events, validated.parsed.network);
  const movements = computeTokenMovements(parsed.events, account, parsed.exclusions);

  return {
    account,
    events: parsed.events,
    exclusions: movements.exclusions,
    statements: movements.statements,
    outcome: outcomeFor(movements.statements, parsed.events),
    network: validated.parsed.network ?? parsed.events[0]?.network ?? null,
    source: validated.parsed.source
  };
}

export function findStatement(result: TokenEventLedgerResult, contract: string) {
  return result.statements.find((statement) => statement.contract === contract);
}
