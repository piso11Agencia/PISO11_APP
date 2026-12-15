"use client";

import { useMemo, useState } from "react";
import { ClientWorkspaceModal } from "@/components/admin/ClientWorkspaceModal";
import { useDashboard } from "@/components/dashboard/DashboardProvider";
import { ClientesSection } from "@/components/dashboard/sections/ClientesSection";

export function AdminClientesView() {
  const { data } = useDashboard();
  const sortedClients = useMemo(
    () =>
      data.clients
        .slice()
        .sort((a, b) => a.name.localeCompare(b.name, "es")),
    [data.clients]
  );

  const [manualId, setManualId] = useState<string | null>(null);
  const [workspaceOpen, setWorkspaceOpen] = useState(false);

  const selectedClientId =
    manualId && sortedClients.some((c) => c.id === manualId)
      ? manualId
      : sortedClients[0]?.id ?? "";

  return (
    <>
      <ClientesSection />

      {sortedClients.length > 0 && (
        <section className="card">
          <h3>Workspace de Marca (Manual, Tono y Objetivos)</h3>
          <div className="fgrid">
            <label className="fld">
              <span>Seleccionar marca</span>
              <select
                value={selectedClientId}
                onChange={(e) => setManualId(e.target.value)}
              >
                {sortedClients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <div
              className="actions"
              style={{ alignItems: "flex-end", justifyContent: "flex-start" }}
            >
              <button
                type="button"
                className="btn pri"
                onClick={() => setWorkspaceOpen(true)}
              >
                Editar Workspace de Marca
              </button>
            </div>
          </div>
        </section>
      )}

      <ClientWorkspaceModal
        open={workspaceOpen}
        clientId={selectedClientId}
        onClose={() => setWorkspaceOpen(false)}
      />
    </>
  );
}
