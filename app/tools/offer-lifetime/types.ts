export type OfferLifetimeErrorCode =
  | "invalid_input"
  | "malformed_data"
  | "unsupported_variant"
  | "too_large";

export interface OfferLifetimeError {
  code: OfferLifetimeErrorCode;
  message: string;
  fieldErrors?: FieldError[];
}

export interface FieldError {
  row?: number;
  group?: number;
  field?: string;
  message: string;
}

export type AssetKind = "native" | "credit_alphanum4" | "credit_alphanum12";

export interface AssetIdentity {
  type: AssetKind;
  code?: string;
  issuer?: string;
  key: string;
}

export interface Rational {
  n: bigint;
  d: bigint;
}

export type OfferEventKind = "offer_created" | "offer_updated" | "offer_removed" | "trade";

export type InputSource = "array" | "horizon_page" | "effect_groups";

export interface OfferLifetimeRow {
  raw: unknown;
  row: number;
  group?: number;
}

export interface OfferLifetimeInput {
  source: InputSource;
  rows: OfferLifetimeRow[];
  network?: string;
}

export interface NormalizedOfferEvent {
  index: number;
  row: number;
  group?: number;
  id?: string;
  pagingToken?: string;
  createdAt?: string;
  account: string;
  seller: string;
  offerId: string;
  kind: OfferEventKind;
  selling?: AssetIdentity;
  buying?: AssetIdentity;
  amount?: bigint;
  price?: Rational;
  priceDecimal?: string;
  soldAmount?: bigint;
  boughtAmount?: bigint;
  network?: string;
}

export interface ExcludedEffect {
  row: number;
  group?: number;
  type: string;
  reason: string;
}

export interface IndexedOfferGroup {
  key: string;
  seller: string;
  offerId: string;
  events: NormalizedOfferEvent[];
}

export interface OfferVersion {
  version: number;
  eventIndex: number;
  row: number;
  kind: OfferEventKind;
  sourceId?: string;
  selling?: AssetIdentity;
  buying?: AssetIdentity;
  amount?: bigint;
  price?: Rational;
  priceDecimal?: string;
  amountDelta?: bigint;
  priceChanged?: boolean;
  openingUnknown: boolean;
  incomplete: boolean;
  notes: string[];
}

export type RemovalCause = "not_removed" | "removed_cause_unproven";

export interface OfferLifecycle {
  key: string;
  seller: string;
  offerId: string;
  selling?: AssetIdentity;
  buying?: AssetIdentity;
  openingUnknown: boolean;
  closed: boolean;
  removalCause: RemovalCause;
  tradeCount: number;
  versions: OfferVersion[];
  incomplete: boolean;
  notes: string[];
}

export interface OfferLifetimeResult {
  source: InputSource;
  network?: string;
  events: NormalizedOfferEvent[];
  exclusions: ExcludedEffect[];
  groups: OfferLifecycle[];
  rowErrors: FieldError[];
  empty: boolean;
  incomplete: boolean;
}
