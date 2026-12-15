"use client";

import { BrandWorkspaceEditor } from "@/components/brands/BrandWorkspaceEditor";
import type { ClientWorkspaceModalProps } from "@/types/admin";

export function ClientWorkspaceModal({
  open,
  clientId,
  onClose,
}: ClientWorkspaceModalProps) {
  if (!open || !clientId) return null;

  return (
    <div
      className="overlay m2"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Workspace de Marca"
        style={{ width: "100%", maxWidth: 1120, margin: "auto 0" }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            marginBottom: 8,
          }}
        >
          <button type="button" className="btn sm" onClick={onClose}>
            Cerrar
          </button>
        </div>
        <BrandWorkspaceEditor clientId={clientId} />
      </div>
    </div>
  );
}
