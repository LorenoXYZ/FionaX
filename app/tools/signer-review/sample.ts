/** Public fixture keys derived from deterministic test seeds. Not live accounts. */
export const SAMPLE_ACCOUNT_A = "GCFIRY65OQE7DFP5KLNS2PF2LVZMUZYJX4OZIEQ36N2IQANUB5XVYOJR";
export const SAMPLE_ACCOUNT_B = "GCATS5YOVB6ROX2WUNKGNQ2MP3GMXDMKSG2O4N5CLX3A6W4PZGZZI55U";
export const SAMPLE_KEY_SHARED = "GDWUSKGGFDI4FRXK5EBTRECZSVQSSWJHHJOGH6JWG3AUMFFMQ435DIAG";
export const SAMPLE_KEY_ACTIVE = "GDFJHLAXAUMHA4OWPOB4P7YO72AQR2HMIUYFOXLXE2DZGM633K7HZDQP";
export const SAMPLE_KEY_UNUSED = "GBXHUHG5FGYLPD6RHL2MKWMP572O6KUXCZXDZJXS4T57ZTMAKBN7DWXN";
export const SAMPLE_HASH_KEY = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";

export const SAMPLE_WINDOW = {
  start: "2026-01-01T00:00:00.000Z",
  end: "2026-03-31T23:59:59.000Z"
};

export const SAMPLE_DOCUMENT = {
  network: "testnet",
  coverage: {
    start: "2025-12-01T00:00:00Z",
    end: "2026-04-01T00:00:00Z"
  },
  signers: [
    {
      account: SAMPLE_ACCOUNT_A,
      key: SAMPLE_ACCOUNT_A,
      type: "ed25519_public_key",
      weight: 1
    },
    {
      account: SAMPLE_ACCOUNT_A,
      key: SAMPLE_KEY_SHARED,
      type: "ed25519_public_key",
      weight: 2
    },
    {
      account: SAMPLE_ACCOUNT_B,
      key: SAMPLE_KEY_SHARED,
      type: "ed25519_public_key",
      weight: 2
    },
    {
      account: SAMPLE_ACCOUNT_A,
      key: SAMPLE_KEY_ACTIVE,
      type: "ed25519_public_key",
      weight: 1
    },
    {
      account: SAMPLE_ACCOUNT_A,
      key: SAMPLE_KEY_UNUSED,
      type: "ed25519_public_key",
      weight: 1
    },
    {
      account: SAMPLE_ACCOUNT_A,
      key: SAMPLE_HASH_KEY,
      type: "sha256_hash",
      weight: 1
    }
  ],
  observations: [
    {
      id: "obs-shared-a",
      account: SAMPLE_ACCOUNT_A,
      key: SAMPLE_KEY_SHARED,
      type: "ed25519_public_key",
      observed_at: "2026-02-10T12:00:00Z"
    },
    {
      id: "obs-shared-b",
      account: SAMPLE_ACCOUNT_B,
      key: SAMPLE_KEY_SHARED,
      type: "ed25519_public_key",
      observed_at: "2026-01-05T08:30:00Z"
    },
    {
      id: "obs-active-a",
      account: SAMPLE_ACCOUNT_A,
      key: SAMPLE_KEY_ACTIVE,
      type: "ed25519_public_key",
      observed_at: "2026-03-20T18:45:00Z"
    },
    {
      id: "obs-hash-old",
      account: SAMPLE_ACCOUNT_A,
      key: SAMPLE_HASH_KEY,
      type: "sha256_hash",
      observed_at: "2025-12-15T09:00:00Z"
    },
    {
      id: "obs-master-a",
      account: SAMPLE_ACCOUNT_A,
      key: SAMPLE_ACCOUNT_A,
      type: "ed25519_public_key",
      observed_at: "2026-01-01T00:00:00Z"
    }
  ]
};

export const SAMPLE_JSON = JSON.stringify(SAMPLE_DOCUMENT, null, 2);

export const SAMPLE_ANNOTATIONS = [
  "SAMPLE_KEY_SHARED is listed on account A and account B. Each account keeps its own last observed use.",
  "SAMPLE_KEY_UNUSED has no observations. The review reports unobserved evidence and does not recommend removal.",
  "The hash signer was observed only before the selected window, so it is grouped as unobserved in-window.",
  "Coverage dates 2025-12-01 through 2026-04-01 appear on every finding.",
  "Master key A is observed exactly at the window start, which is inclusive."
];

export const SAMPLE_EXPECTED = {
  kind: "complete" as const,
  network: "testnet",
  coverageStart: "2025-12-01T00:00:00.000Z",
  coverageEnd: "2026-04-01T00:00:00.000Z",
  groups: [
    { lastObservedDate: "2026-03-20", keys: [SAMPLE_KEY_ACTIVE], accounts: [SAMPLE_ACCOUNT_A] },
    { lastObservedDate: "2026-02-10", keys: [SAMPLE_KEY_SHARED], accounts: [SAMPLE_ACCOUNT_A] },
    { lastObservedDate: "2026-01-05", keys: [SAMPLE_KEY_SHARED], accounts: [SAMPLE_ACCOUNT_B] },
    { lastObservedDate: "2026-01-01", keys: [SAMPLE_ACCOUNT_A], accounts: [SAMPLE_ACCOUNT_A] },
    { lastObservedDate: "unobserved", keys: [SAMPLE_KEY_UNUSED, SAMPLE_HASH_KEY], accounts: [SAMPLE_ACCOUNT_A, SAMPLE_ACCOUNT_A] }
  ]
};
