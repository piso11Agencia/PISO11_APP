"use client";

import {
  formatFxDateTime,
  getFxStatusTag,
} from "@/components/dashboard/FxQuoteBadge";
import { useFxRateForm } from "@/hooks/useDashboardForms";
import { fmt } from "@/lib/dashboard/calculations";

export function FxRateModal() {
  const {
    usdRate,
    setUsdRate,
    currentRate,
    fxQuote,
    fxLoading,
    isAdmin,
    error,
    saving,
    handleRefreshBna,
    handleSubmit,
    handleSwitchToAutoBna,
    closeFormModal,
  } = useFxRateForm();

  const statusTag = getFxStatusTag(fxQuote);

  return (
    <div
      className="overlay m2"
      onClick={(e) => {
        if (e.target === e.currentTarget && !saving) closeFormModal();
      }}
    >
      <form
        className="sheet"
        role="dialog"
        aria-modal="true"
        onSubmit={handleSubmit}
      >
        <h3>Cotización del dólar ({statusTag})</h3>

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
          </div>
        </div>

        {isAdmin ? (
          <>
            <div className="fgrid">
              <label className="fld">
                <span>Contingencia manual (1 dólar en pesos)</span>
                <input
                  type="number"
                  step="any"
                  inputMode="decimal"
                  value={usdRate}
                  onChange={(e) => setUsdRate(e.target.value)}
                  required
                />
                <small>
                  Usar solo como contingencia si necesitás fijar un valor manual
                  temporalmente.
                </small>
              </label>
            </div>
            {error && (
              <div className="note bad" role="alert">
                {error}
              </div>
            )}
            <div className="actions">
              <button
                type="button"
                className="btn"
                onClick={closeFormModal}
                disabled={saving}
              >
                Cerrar
              </button>
              {fxQuote?.isManualOverride && (
                <button
                  type="button"
                  className="btn"
                  disabled={saving}
                  onClick={() => void handleSwitchToAutoBna()}
                >
                  Volver a BNA automático
                </button>
              )}
              <button
                type="submit"
                className="btn pri"
                disabled={saving || fxLoading}
              >
                {saving ? "Guardando…" : "Activar contingencia manual"}
              </button>
            </div>
          </>
        ) : (
          <div className="actions">
            <button
              type="button"
              className="btn pri"
              onClick={closeFormModal}
            >
              Cerrar
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
