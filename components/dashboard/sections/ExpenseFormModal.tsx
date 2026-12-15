"use client";

import { useExpenseForm } from "@/hooks/useDashboardForms";
import {
  CURRENCIES,
  EXPENSE_CATEGORIES,
  type Currency,
  type ExpenseInput,
  type ExpenseRecord,
} from "@/lib/schemas/domain";

interface ExpenseFormModalProps {
  expense?: ExpenseRecord;
}

export function ExpenseFormModal({ expense }: ExpenseFormModalProps) {
  const {
    isEdit,
    sortedClients,
    date,
    setDate,
    category,
    setCategory,
    amount,
    setAmount,
    currency,
    setCurrency,
    clientId,
    setClientId,
    note,
    setNote,
    error,
    saving,
    handleSubmit,
    handleDelete,
    closeFormModal,
  } = useExpenseForm(expense);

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
        <h3>{isEdit ? "Editar gasto" : "Registrar gasto"}</h3>

        <div className="fgrid">
          <label className="fld">
            <span>Fecha</span>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              autoFocus
            />
          </label>

          <label className="fld">
            <span>Categoría</span>
            <select
              value={category}
              onChange={(e) =>
                setCategory(e.target.value as ExpenseInput["category"])
              }
            >
              {EXPENSE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <small>
              La publicidad que los clientes pagan directo a Meta o Google no va
              acá: se registra en Campañas.
            </small>
          </label>

          <label className="fld">
            <span>Monto</span>
            <input
              type="number"
              step="any"
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </label>

          <label className="fld">
            <span>Moneda</span>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value as Currency)}
            >
              {CURRENCIES.map((cur) => (
                <option key={cur} value={cur}>
                  {cur}
                </option>
              ))}
            </select>
          </label>

          <label className="fld full">
            <span>Cliente (opcional)</span>
            <select
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
            >
              <option value="">General de la agencia</option>
              {sortedClients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>

          <label className="fld full">
            <span>Detalle</span>
            <input
              placeholder="Ej: suscripción de IA, recarga de Meta para el cliente"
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
          {isEdit && (
            <button
              type="button"
              className="btn danger spacer"
              onClick={handleDelete}
              disabled={saving}
            >
              Eliminar
            </button>
          )}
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
