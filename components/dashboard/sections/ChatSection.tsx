"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { BrandChatPanel } from "@/components/ai/BrandChatPanel";
import { DashboardBanner } from "@/components/dashboard/DashboardBanner";
import { useDashboard } from "@/components/dashboard/DashboardProvider";

export function ChatSection() {
  const { data, isAdmin, canView } = useDashboard();
  const canViewBrands = canView("marcas");
  const searchParams = useSearchParams();
  const initialParam = searchParams.get("clientId") ?? "";

  const sortedClients = useMemo(
    () =>
      data.clients
        .slice()
        .sort((a, b) => a.name.localeCompare(b.name, "es")),
    [data.clients]
  );

  const [manualClientId, setManualClientId] = useState<string | null>(null);

  const resolvedClient = useMemo(() => {
    if (!sortedClients.length) return null;
    if (manualClientId) {
      const found = sortedClients.find((c) => c.id === manualClientId);
      if (found) return found;
    }
    if (initialParam) {
      const fromQuery = sortedClients.find((c) => c.id === initialParam);
      if (fromQuery) return fromQuery;
    }
    return sortedClients[0];
  }, [sortedClients, manualClientId, initialParam]);

  return (
    <>
      <DashboardBanner />

      <div className="head">
        <h2>Chat IA por marca</h2>
        {resolvedClient && (
          <div className="btns" style={{ alignItems: "center" }}>
            <label
              className="fld"
              style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
            >
              <span>Marca</span>
              <select
                value={resolvedClient.id}
                onChange={(e) => setManualClientId(e.target.value)}
                style={{ width: "auto", minWidth: 180 }}
              >
                {sortedClients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            {canViewBrands && (
              <Link
                className="btn sm"
                href={`/gestion/marcas/${resolvedClient.id}`}
                style={{ textDecoration: "none" }}
              >
                Ver Workspace
              </Link>
            )}
          </div>
        )}
      </div>

      {resolvedClient ? (
        <BrandChatPanel
          key={resolvedClient.id}
          clientId={resolvedClient.id}
          clientName={resolvedClient.name}
        />
      ) : (
        <section className="card">
          <div className="empty">
            {data.loaded.clients
              ? isAdmin
                ? "Cargá un cliente primero para usar el chat de marca."
                : "Todavía no tenés marcas asignadas para chatear."
              : "Cargando marcas…"}
          </div>
        </section>
      )}
    </>
  );
}
