"use client";

import { DashboardBanner } from "@/components/dashboard/DashboardBanner";
import { useDashboard } from "@/components/dashboard/DashboardProvider";
import { Pagination } from "@/components/dashboard/Pagination";
import { useClientsView } from "@/hooks/useClientsView";
import { useTodayStr } from "@/hooks/useTodayStr";
import {
  CICLOS,
  ESTADOS,
  TRAFFIC_LIGHT_CLASS,
  dLabel,
  fmt,
  termAt,
  termsOf,
} from "@/lib/dashboard/calculations";
import { buildClientWhatsAppUrl } from "@/lib/dashboard/whatsapp";

export function ClientesSection() {
  const {
    totalClientsCount,
    query,
    setQuery,
    filteredClients,
    paginatedClients,
    alertsByClientId,
    currentPage,
    totalPages,
    pageSize,
    setPage,
    expectedThisMonthTotal,
    openFicha,
    openClientForm,
    handleExportCsv,
  } = useClientsView();

  const { role, canView, canEdit } = useDashboard();
  const canEditClients = canEdit("clientes");
  const canSeeForecast = role !== "CLIENTE" && (canView("cobranzas") || canEditClients);

  const today = useTodayStr();

  return (
    <>
      <DashboardBanner />

      <div className="head">
        <h2>{role === "CLIENTE" ? "Mi ficha" : "Clientes"}</h2>
        {canEditClients && (
          <div className="btns">
            <button type="button" className="btn" onClick={handleExportCsv}>
              Exportar CSV
            </button>
            <button
              type="button"
              className="btn pri"
              onClick={() => openClientForm()}
            >
              + Cliente
            </button>
          </div>
        )}
      </div>

      <section className="card">
        <label className="fld">
          <span>Buscar cliente</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Nombre, contacto u origen"
          />
        </label>

        <div className="list">
          {paginatedClients.length ? (
            <>
              {paginatedClients.map((c) => {
                const t = termAt(c, today) ?? termsOf(c).slice(-1)[0];
                const alert = alertsByClientId[c.id];
                const waUrl = alert ? buildClientWhatsAppUrl(c, alert) : null;
                const meta =
                  [
                    c.origin,
                    c.contact,
                    alert?.dueDate ? `Vence ${dLabel(alert.dueDate)}` : "",
                  ]
                    .filter(Boolean)
                    .join(" · ") || "Sin datos de contacto";
                return (
                  <div
                    key={c.id}
                    className="crow s-na"
                    role="button"
                    tabIndex={0}
                    style={{
                      gridTemplateColumns:
                        "minmax(0, 1.6fr) minmax(0, 1fr) auto",
                    }}
                    onClick={() => openFicha(c.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        openFicha(c.id);
                      }
                    }}
                  >
                    <div>
                      <div className="nm">
                        {c.name}
                        {c.status === "nuevo" && (
                          <>
                            {" "}
                            <span className="pill p-new">Nuevo</span>
                          </>
                        )}
                        {(c.status === "saliente" ||
                          c.status === "pausado") && (
                          <>
                            {" "}
                            <span className="pill p-out">
                              {ESTADOS[c.status]}
                            </span>
                          </>
                        )}
                      </div>
                      <div className="meta">{meta}</div>
                    </div>

                    <div className="amts">
                      <span>
                        {t
                          ? `${fmt(t.fee, c.currency)} · ${(CICLOS[t.cycle] || CICLOS.mensual).l.split(" ")[0].toLowerCase()}`
                          : "Sin acuerdo"}
                      </span>
                    </div>

                    <div className="act">
                      {alert && (
                        <span
                          className={`pill ${TRAFFIC_LIGHT_CLASS[alert.trafficLight]}`}
                        >
                          {alert.statusLabel}
                        </span>
                      )}
                      {c.agreementUrl ? (
                        <span className="pill p-ok">Acuerdo con link</span>
                      ) : (
                        <span className="pill p-na">Sin link al acuerdo</span>
                      )}
                      {role !== "CLIENTE" &&
                        (waUrl ? (
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn sm wa"
                            onClick={(e) => e.stopPropagation()}
                          >
                            WhatsApp
                          </a>
                        ) : (
                          <button
                            type="button"
                            className="btn sm"
                            disabled
                            title="Sin teléfono cargado"
                            onClick={(e) => e.stopPropagation()}
                          >
                            WhatsApp
                          </button>
                        ))}
                    </div>
                  </div>
                );
              })}

              {canSeeForecast && (
                <div className="meta" style={{ padding: "4px 2px" }}>
                  Facturación prevista este mes con los clientes activos:{" "}
                  <b>{fmt(expectedThisMonthTotal)}</b>
                </div>
              )}

              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={filteredClients.length}
                pageSize={pageSize}
                onPageChange={setPage}
              />
            </>
          ) : (
            <div className="empty">
              {totalClientsCount
                ? "No hay resultados."
                : "Todavía no hay clientes."}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
