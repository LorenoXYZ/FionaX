import {
  SAMPLE_ACCOUNT,
  SAMPLE_SENDER,
  SAMPLE_TOKEN_1,
  SAMPLE_TOKEN_2
} from "@/app/tools/token-event-ledger/lib/sample-catalog";

export const missingDecimalsEvent = {
  id: "evt-nodec-1",
  contractId: SAMPLE_TOKEN_1,
  from: SAMPLE_SENDER,
  to: SAMPLE_ACCOUNT,
  amount: "99"
};

export const incompleteJson = JSON.stringify({
  account: SAMPLE_ACCOUNT,
  events: [missingDecimalsEvent]
});

export const twoContractsMissingDecimalsJson = JSON.stringify({
  account: SAMPLE_ACCOUNT,
  events: [
    missingDecimalsEvent,
    {
      id: "evt-nodec-2",
      contractId: SAMPLE_TOKEN_2,
      from: SAMPLE_SENDER,
      to: SAMPLE_ACCOUNT,
      amount: "4"
    }
  ]
});

export const unrelatedOnlyJson = JSON.stringify({
  account: SAMPLE_ACCOUNT,
  events: [
    {
      id: "evt-unrelated-1",
      contractId: SAMPLE_TOKEN_1,
      from: SAMPLE_SENDER,
      to: "GDWUSKGGFDI4FRXK5EBTRECZSVQSSWJHHJOGH6JWG3AUMFFMQ435DIAG",
      amount: "7",
      decimals: 7
    }
  ]
});
