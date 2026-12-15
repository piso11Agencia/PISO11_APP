"use client";

import { useDashboard } from "@/components/dashboard/DashboardProvider";
import { fmt } from "@/lib/dashboard/calculations";
import type { FxQuoteResponse } from "@/types/fx";

export function getFxStatusTag(fxQuote: FxQuoteResponse | null): string {
  if (!fxQuote) return "BNA Venta";
  if (fxQuote.isManualOverride) return "Contingencia";
  if (fxQuote.isFallback) return "Respaldo";
  return "BNA Venta";
}

export function formatFxDateTime(iso?: string): string {
  if (!iso) return "sin fecha";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "sin fecha";
  return parsed.toLocaleString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatFxHeaderText(
  rate: number,
  fxQuote: FxQuoteResponse | null
): string {
  return `US$ 1 = ${fmt(rate)} · ${getFxStatusTag(fxQuote)}`;
}

export function formatFxHeaderTitle(fxQuote: FxQuoteResponse | null): string {
  if (!fxQuote) {
    return "Cotización del dólar usada para los totales";
  }
  return `${fxQuote.sourceLabel} · Actualizado ${formatFxDateTime(fxQuote.updatedAt)}`;
}

export function FxQuoteBadge() {
  const { data, fxQuote, fxLoading } = useDashboard();
  const rate = fxQuote?.rate ?? data.settings.usdRate;
  const tag = getFxStatusTag(fxQuote);
  const isWarning = Boolean(fxQuote?.isFallback || fxQuote?.isManualOverride);

  return (
    <div
      className={`note${isWarning ? " warn" : ""}`}
      style={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
      }}
    >
      <span>
        Cotización aplicada: <strong>{tag}</strong> · US$ 1 ={" "}
        <strong>{fmt(rate)}</strong>
        {fxQuote?.updatedAt
          ? ` · Actualizado ${formatFxDateTime(fxQuote.updatedAt)}`
          : fxLoading
            ? " · Consultando BNA…"
            : ""}
      </span>
      {fxQuote?.sourceLabel && (
        <span style={{ fontSize: 12, color: "var(--muted)" }}>
          Origen: {fxQuote.sourceLabel}
        </span>
      )}
    </div>
  );
}
