"use client";

import { useTermForm } from "@/hooks/useDashboardForms";
import { CICLOS, fmt } from "@/lib/dashboard/calculations";
import { CYCLES, type Cycle } from "@/lib/schemas/domain";

interface TermFormModalProps {
  clientId: string;
}

export function TermFormModal({ clientId }: TermFormModalProps) {
  const {
    client,
    currentTerm,
    from,
    setFrom,
    fee,
    setFee,
    inc,
    setInc,
    cycle,
    setCycle,
    note,
    setNote,
    error,
    saving,
    handleSubmit,
    closeFormModal,
  } = useTermForm(clientId);

  if (!client) return null;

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
        <h3>Nuevo acuerdo o aumento</h3>

        <div className="fgrid">
          <label className="fld">
            <span>Rige desde</span>
            <input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              required
              autoFocus
            />
            <small>
              Puede ser una fecha futura: la proyección la tiene en cuenta.
            </small>
          </label>

          <label className="fld">
            <span>Nuevo valor por cobro</span>
            <input
              type="number"
              step="any"
              inputMode="decimal"
              value={fee}
              onChange={(e) => setFee(e.target.value)}
            />
            {currentTerm && (
              <small>
                Valor actual: {fmt(currentTerm.fee, client.currency)}
              </small>
            )}
          </label>

          <label className="fld">
            <span>O aumento en %</span>
            <input
              type="number"
              step="any"
              inputMode="decimal"
              value={inc}
              onChange={(e) => setInc(e.target.value)}
            />
            <small>
              Si completás el %, se calcula sobre el valor actual.
            </small>
          </label>

          <label className="fld">
            <span>Frecuencia de cobro</span>
            <select
              value={cycle}
              onChange={(e) => setCycle(e.target.value as Cycle)}
            >
              {CYCLES.map((cy) => (
                <option key={cy} value={cy}>
                  {CICLOS[cy].l}
                </option>
              ))}
            </select>
          </label>

          <label className="fld full">
            <span>Nota del acuerdo</span>
            <input
              placeholder="Ej: aumento trimestral, se suma Google Ads"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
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
            Cancelar
          </button>
          <button type="submit" className="btn pri" disabled={saving}>
            {saving ? "Guardando…" : "Guardar"}
          </button>
        </div>
      </form>
    </div>
  );
}
