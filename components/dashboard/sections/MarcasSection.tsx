"use client";

import Link from "next/link";
import { DashboardBanner } from "@/components/dashboard/DashboardBanner";
import { useDashboard } from "@/components/dashboard/DashboardProvider";
import { Pagination } from "@/components/dashboard/Pagination";
import { useMarcasView } from "@/hooks/useMarcasView";
import { ESTADOS } from "@/lib/dashboard/calculations";

export function MarcasSection() {
  const {
    totalClientsCount,
    query,
    setQuery,
    filteredBrands,
    paginatedBrands,
    currentPage,
    totalPages,
    pageSize,
    setPage,
  } = useMarcasView();
  const { role, canView } = useDashboard();
  const canViewChats = canView("chats");
  const isCliente = role === "CLIENTE";

  return (
    <>
      <DashboardBanner />

      <div className="head">
        <h2>{isCliente ? "Mi marca" : "Marcas y Workspaces"}</h2>
      </div>

      <section className="card">
        <label className="fld">
          <span>Buscar marca</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Nombre, contacto u origen"
          />
        </label>

        <div className="list">
          {paginatedBrands.length ? (
            paginatedBrands.map((c) => (
              <div
                key={c.id}
                className="crow s-na"
                style={{
                  gridTemplateColumns: "minmax(0, 1.8fr) auto",
                  cursor: "default",
                }}
              >
                <div>
                  <div className="nm">
                    {c.name}{" "}
                    <span className="pill p-na">
                      {ESTADOS[c.status] ?? c.status}
                    </span>
                  </div>
                  <div className="meta">
                    {[c.origin, c.contact].filter(Boolean).join(" · ") ||
                      "Workspace de marca y asistente IA"}
                  </div>
                </div>

                <div className="act">
                  <Link
                    className="btn sm pri"
                    href={`/gestion/marcas/${c.id}`}
                    style={{ textDecoration: "none" }}
                  >
                    Workspace
                  </Link>
                  {canViewChats && (
                    <Link
                      className="btn sm"
                      href={`/gestion/chat?clientId=${c.id}`}
                      style={{ textDecoration: "none" }}
                    >
                      Chat IA
                    </Link>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="empty">
              {totalClientsCount
                ? "No hay marcas que coincidan con la búsqueda."
                : isCliente
                  ? "Todavía no tenés una marca asignada."
                  : canView("clientes")
                    ? "Todavía no hay clientes cargados."
                    : "Todavía no tenés marcas asignadas."}
            </div>
          )}
        </div>

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={filteredBrands.length}
          pageSize={pageSize}
          onPageChange={setPage}
        />
      </section>
    </>
  );
}
