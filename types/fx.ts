export type FxSource =
  | "bna_dolarapi"
  | "manual_override"
  | "firestore_fallback"
  | "default_fallback";

export interface FxQuoteResponse {
  ok: true;
  rate: number;
  source: FxSource;
  sourceLabel: string;
  updatedAt: string;
  isFallback: boolean;
  isManualOverride: boolean;
}
