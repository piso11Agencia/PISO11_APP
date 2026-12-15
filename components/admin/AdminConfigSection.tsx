"use client";

import { AiProvidersSettingsPanel } from "@/components/ai/AiProvidersSettingsPanel";
import {
  formatFxDateTime,
  getFxStatusTag,
} from "@/components/dashboard/FxQuoteBadge";
import { ADMIN_COPY } from "@/constants/admin";
import { useAdminUsdSettings } from "@/hooks/useAdminUsdSettings";
import { fmt } from "@/lib/dashboard/calculations";

export function AdminConfigSection() {
  const {
    currentRate,
    fxQuote,
    fxLoading,
    isAdmin,
    usdRateValue,
    setUsdRateValue,
    saving,
    error,
    handleRefreshBna,
    handleSubmit,
    handleSwitchToAutoBna,
  } = useAdminUsdSettings();

  const statusTag = getFxStatusTag(fxQuote);

  return (
    <>
      <div className="head">
        <h2>Configuración General e IA</h2>
      </div>

      <section className="card">
        <h3>
          {ADMIN_COPY.usdSectionTitle} ({statusTag})
        </h3>
        <div className="note" style={{ marginBottom: 14 }}>
          <div>
            <strong>US$ 1 = {fmt(currentRate)}</strong>
            {fxQuote?.sourceLabel ? ` · ${fxQuote.sourceLabel}` : ""}
          </div>
          <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 4 }}>
            Última actualización: {formatFxDateTime(fxQuote?.updatedAt)}
          </div>
          <div className="btns" style={{ marginTop: 10 }}>
            <button
              type="button"
              className="btn sm"
              disabled={fxLoading || saving}
              onClick={() => void handleRefreshBna()}
            >
              {fxLoading ? "Actualizando BNA…" : "Actualizar BNA ahora"}
            </button>
            {isAdmin && fxQuote?.isManualOverride && (
              <button
                type="button"
                className="btn sm"
                disabled={saving}
                onClick={() => void handleSwitchToAutoBna()}
              >
                Volver a BNA automático
              </button>
            )}
          </div>
        </div>

        {isAdmin && (
          <form onSubmit={handleSubmit} className="fgrid">
            <label className="fld">
              <span>{ADMIN_COPY.usdFieldLabel} (contingencia manual)</span>
              <input
                type="number"
                step="any"
                inputMode="decimal"
                value={usdRateValue}
                onChange={(e) => setUsdRateValue(e.target.value)}
                required
              />
            </label>
            <div
              className="actions"
              style={{ alignItems: "flex-end", justifyContent: "flex-start" }}
            >
              <button type="submit" className="btn pri" disabled={saving}>
                {saving ? ADMIN_COPY.usdSavingBtn : "Activar contingencia manual"}
              </button>
            </div>
          </form>
        )}

        {error && (
          <div className="note bad" role="alert">
            {error}
          </div>
        )}
      </section>

      <AiProvidersSettingsPanel />
    </>
  );
}
