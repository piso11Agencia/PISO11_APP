"use client";

import { usePaymentForm } from "@/hooks/useDashboardForms";
import {
  CURRENCIES,
  PAYMENT_CONCEPTS,
  PAYMENT_METHODS,
  type Currency,
  type PaymentInput,
  type PaymentRecord,
} from "@/lib/schemas/domain";

interface PaymentFormModalProps {
  clientId?: string;
  payment?: PaymentRecord;
}

export function PaymentFormModal({ clientId, payment }: PaymentFormModalProps) {
  const {
    isEdit,
    sortedClients,
    clientId: selectedClientId,
    handleClientChange,
    date,
    setDate,
    amount,
    setAmount,
    currency,
    setCurrency,
    method,
    setMethod,
    concept,
    setConcept,
    invoice,
    setInvoice,
    note,
    setNote,
    error,
    saving,
    handleSubmit,
    handleDelete,
    closeFormModal,
  } = usePaymentForm({ clientId, payment });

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
        <h3>{isEdit ? "Editar cobro" : "Registrar cobro"}</h3>

        <div className="fgrid">
          <label className="fld full">
            <span>Cliente</span>
            <select
              value={selectedClientId}
              onChange={(e) => handleClientChange(e.target.value)}
            >
              {sortedClients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>

          <label className="fld">
            <span>Fecha de cobro</span>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </label>

          <label className="fld">
            <span>Monto cobrado</span>
            <input
              type="number"
              step="any"
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              autoFocus={!clientId}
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

          <label className="fld">
            <span>Medio de pago</span>
            <select
              value={method}
              onChange={(e) =>
                setMethod(e.target.value as PaymentInput["method"])
              }
            >
              {PAYMENT_METHODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </label>

          <label className="fld">
            <span>Concepto</span>
            <select
              value={concept}
              onChange={(e) =>
                setConcept(e.target.value as PaymentInput["concept"])
              }
            >
              {PAYMENT_CONCEPTS.map((co) => (
                <option key={co} value={co}>
                  {co}
                </option>
              ))}
            </select>
          </label>

          <label className="fld">
            <span>Factura / comprobante</span>
            <input
              placeholder="Ej: C 0001-00000123"
              value={invoice}
              onChange={(e) => setInvoice(e.target.value)}
            />
          </label>

          <label className="fld">
            <span>Nota</span>
            <input value={note} onChange={(e) => setNote(e.target.value)} />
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
