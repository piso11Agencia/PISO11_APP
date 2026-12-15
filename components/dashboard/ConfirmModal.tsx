"use client";

import { useState } from "react";
import { useDashboard } from "@/components/dashboard/DashboardProvider";

export function ConfirmModal() {
  const { modal, closeConfirm } = useDashboard();
  const [busy, setBusy] = useState(false);

  if (!modal.confirm) return null;

  const { message, confirmLabel, onConfirm } = modal.confirm;

  const handleConfirm = async () => {
    setBusy(true);
    try {
      await onConfirm();
      closeConfirm();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="overlay m2"
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) {
          closeConfirm();
        }
      }}
    >
      <div className="sheet small" role="dialog" aria-modal="true">
        <h3>Confirmar</h3>
        <p style={{ margin: 0 }}>{message}</p>
        <div className="actions">
          <button
            type="button"
            className="btn"
            onClick={closeConfirm}
            disabled={busy}
          >
            Cancelar
          </button>
          <button
            type="button"
            className="btn bad"
            onClick={handleConfirm}
            disabled={busy}
          >
            {busy ? "Procesando…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
