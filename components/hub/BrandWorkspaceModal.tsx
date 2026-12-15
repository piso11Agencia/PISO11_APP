"use client";

import { BrandWorkspaceEditor } from "@/components/brands/BrandWorkspaceEditor";
import type { BrandWorkspaceModalProps } from "@/types/hub";

export function BrandWorkspaceModal({
  open,
  clientId,
  onClose,
}: BrandWorkspaceModalProps) {
  if (!open || !clientId) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Manual y Objetivos de Marca"
        className="my-auto w-full max-w-6xl"
      >
        <div className="mb-2 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-100"
          >
            Cerrar
          </button>
        </div>
        <BrandWorkspaceEditor clientId={clientId} />
      </div>
    </div>
  );
}
