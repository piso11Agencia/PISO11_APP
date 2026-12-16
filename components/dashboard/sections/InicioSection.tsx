"use client";

import Link from "next/link";
import { ClientRowCard } from "@/components/dashboard/ClientRowCard";
import { DashboardBanner } from "@/components/dashboard/DashboardBanner";
import { HorizontalBars } from "@/components/dashboard/HorizontalBars";
import { Pagination } from "@/components/dashboard/Pagination";
import { UpcomingDueModal } from "@/components/dashboard/sections/UpcomingDueModal";
import { INICIO_FILTERS } from "@/constants/dashboard";
import { useInicioView } from "@/hooks/useInicioView";
import {
  CICLOS,
  DIAS_LARGO,
  ESTADOS,
  TRAFFIC_LIGHT_CLASS,
  dLabel,
  fmt,
  fmtK,
  roasTxt,
  termAt,
  ymEnd,
  ymLabel,
  type MonthClientRow,
} from "@/lib/dashboard/calculations";
import { buildClientWhatsAppUrl } from "@/lib/dashboard/whatsapp";

function formatCobroMeta(row: MonthClientRow, ym: string): string {
  const c = row.c;
  const t = termAt(c, ymEnd(ym));
  if (!t) return "Sin acuerdo";
  const base = `${fmt(t.fee, c.currency)} ${(CICLOS[t.cycle] || CICLOS.mensual).l.split(" ")[0].toLowerCase()}`;
  if (t.cycle === "semanal") {
    const dayText =
      c.payWeekday !== "" && c.payWeekday != null
        ? `los ${DIAS_LARGO[Number(c.payWeekday)].toLowerCase()}`
        : "semanal";
    return `${base} · ${dayText}`;
  }
  if (t.cycle === "servicio") return `${base} · por servicio`;
  return c.payDay ? `${base} · día ${c.payDay}` : `${base} · sin día`;
}

export function InicioSection() {
  const {
    ym,
    role,
    isAdmin,
    canCreatePayment,
    canCreateExpense,
    canCreateCampaign,
    canCreateClient,
    canViewReport,
    canViewFinancialSummary,
    canFilterCobranzas,
    totalClientsCount,
    stats,
    alertsByClientId,
    upcomingDueItems,
    upcomingDueTotal,
    upcomingModalOpen,
    setUpcomingModalOpen,
    filter,
    setFilter,
    filteredRows,
    paginatedRows,
    currentPage,
    totalPages,
    pageSize,
    setPage,
    originItems,
    categoryItems,
    expensesCount,
    expensesPctOfCollected,
    topOrigin,
    collectionPct,
    clientsWithChargeCount,
    openFicha,
    openPaymentForm,
    openExpenseForm,
    openCampaignForm,
    openClientForm,
  } = useInicioView();

  return (
    <>
      <DashboardBanner />

      <div className="head">
        <h2>{ymLabel(ym)}</h2>
        {(canCreatePayment ||
          canCreateExpense ||
          canCreateCampaign ||
          canCreateClient ||
          canViewReport) && (
          <div className="btns">
            {canCreatePayment && (
              <button
                type="button"
                className="btn pri"
                onClick={() => openPaymentForm()}
              >
                + Cobro
              </button>
            )}
            {canCreateExpense && (
              <button
                type="button"
                className="btn"
                onClick={() => openExpenseForm()}
              >
                + Gasto
              </button>
            )}
            {canCreateCampaign && (
              <button
                type="button"
                className="btn"
                onClick={() => openCampaignForm()}
              >
                + Campaña
              </button>
            )}
            {canCreateClient && (
              <button
                type="button"
                className="btn"
                onClick={() => openClientForm()}
              >
                + Cliente
              </button>
            )}
            {canViewReport && (
              <Link className="btn" href="/gestion/informe">
                Informe
              </Link>
            )}
          </div>
        )}
      </div>

      {canViewFinancialSummary && (
        <>
          <div className="tiles inicio-tiles">
            <div className="tile">
              <small>Previsto del mes</small>
              <b>{fmt(stats.exp)}</b>
              <span className="sub">
                {clientsWithChargeCount} clientes con cobro
              </span>
            </div>

            <div className="tile ok">
              <small>Cobrado</small>
              <b>{fmt(stats.col)}</b>
              <span className="sub">{collectionPct}% de lo previsto</span>
              <div className="bar">
                <i style={{ width: `${Math.min(100, collectionPct)}%` }} />
              </div>
            </div>

            <div className={`tile${stats.pend > 0 ? " bad" : ""}`}>
              <small>Falta cobrar</small>
              <b>{fmt(stats.pend)}</b>
              <span className="sub">
                {stats.pendN} cliente{stats.pendN === 1 ? "" : "s"}
              </span>
            </div>

            <button
              type="button"
              className="tile warn tile-btn"
              onClick={() => setUpcomingModalOpen(true)}
            >
              <small>Próximos vencimientos (5 días)</small>
              <b>{upcomingDueItems.length}</b>
              <span className="sub">
                {upcomingDueItems.length
                  ? `${fmt(upcomingDueTotal)} por vencer`
                  : "sin vencimientos próximos"}
              </span>
            </button>

            <div className="tile">
              <small>Gastos</small>
              <b>{fmt(stats.gastos)}</b>
              <span className="sub">herramientas, IA y publicidad propia</span>
            </div>

            <div className="tile">
              <small>Cobrado menos gastos</small>
              <b>{fmt(stats.neto)}</b>
              <span className="sub">resultado del mes</span>
            </div>

            <div className="tile">
              <small>ROAS de campañas</small>
              <b>{roasTxt(stats.rev, stats.spend)}</b>
              <span className="sub">
                {stats.camps.length
                  ? `${fmt(stats.rev)} sobre ${fmt(stats.spend)}`
                  : "sin campañas cargadas"}
              </span>
            </div>
          </div>

          <div className="grid2-equal inicio-top-analytics">
            <section className="card">
              <div className="card-head-row">
                <h3>Canales de venta · Origen del cliente</h3>
                <span className="card-meta">
                  {topOrigin
                    ? `Líder: ${topOrigin.label} (${fmtK(topOrigin.value)}) · ${originItems.length} ${originItems.length === 1 ? "canal" : "canales"}`
                    : "Sin canales activos"}
                </span>
              </div>
              <HorizontalBars items={originItems} formatValue={fmtK} />
            </section>

            <section className="card">
              <div className="card-head-row">
                <h3>Estadísticas de gastos del mes</h3>
                <span className="card-meta">
                  {fmt(stats.gastos)} · {expensesCount}{" "}
                  {expensesCount === 1 ? "movimiento" : "movimientos"}
                  {stats.col > 0
                    ? ` · ${expensesPctOfCollected}% sobre cobrado`
                    : ""}
                </span>
              </div>
              <HorizontalBars items={categoryItems} formatValue={fmtK} />
            </section>
          </div>
        </>
      )}

      <section className="card">
        <h3>
          {role === "CLIENTE"
            ? "Mi cuenta"
            : canViewFinancialSummary
              ? "Clientes del mes"
              : "Marcas asignadas"}
        </h3>
        {canFilterCobranzas && (
          <div className="chips" style={{ marginBottom: 12 }}>
            {INICIO_FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                className="chipbtn"
                aria-pressed={filter === f.key}
                onClick={() => setFilter(f.key)}
              >
                {f.label}
              </button>
            ))}
          </div>
        )}

        {role === "CLIENTE" ? (
          <div className="list">
            {paginatedRows.length ? (
              paginatedRows.map((row) => (
                <ClientRowCard
                  key={row.c.id}
                  row={row}
                  ym={ym}
                  alert={alertsByClientId[row.c.id]}
                  isAdmin={false}
                  onOpenFicha={openFicha}
                  onCollect={(clientId) => openPaymentForm({ clientId })}
                />
              ))
            ) : (
              <div className="empty">Todavía no tenés una marca asignada.</div>
            )}
          </div>
        ) : paginatedRows.length ? (
          <div className="tablewrap">
            <table className="inicio-table">
              <thead>
                <tr>
                  <th>Cliente</th>
                  <th>Acuerdo / Cobro</th>
                  <th className="r">Previsto</th>
                  <th className="r">Cobrado</th>
                  <th>Vencimiento</th>
                  <th>Estado</th>
                  <th className="r">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {paginatedRows.map((row) => {
                  const { c, s } = row;
                  const alert = alertsByClientId[c.id];
                  const waUrl = alert ? buildClientWhatsAppUrl(c, alert) : null;
                  const canCollect =
                    canCreatePayment && (s.k === "pend" || s.k === "parcial");

                  return (
                    <tr key={c.id}>
                      <td>
                        <strong>{c.name}</strong>
                        {c.status === "nuevo" && (
                          <>
                            {" "}
                            <span className="pill p-new">Nuevo</span>
                          </>
                        )}
                        {(c.status === "saliente" || c.status === "pausado") && (
                          <>
                            {" "}
                            <span className="pill p-out">
                              {ESTADOS[c.status]}
                            </span>
                          </>
                        )}
                      </td>
                      <td style={{ color: "var(--muted)", fontSize: 13 }}>
                        {formatCobroMeta(row, ym)}
                      </td>
                      <td className="r">{fmt(s.exp)}</td>
                      <td className="r">{fmt(s.col)}</td>
                      <td>{alert?.dueDate ? dLabel(alert.dueDate) : "—"}</td>
                      <td>
                        {alert ? (
                          <span
                            className={`pill ${TRAFFIC_LIGHT_CLASS[alert.trafficLight]}`}
                          >
                            {alert.statusLabel}
                          </span>
                        ) : null}
                      </td>
                      <td className="r table-actions-cell">
                        <div className="table-actions">
                          {canCollect && (
                            <button
                              type="button"
                              className="btn sm pri"
                              onClick={() => openPaymentForm({ clientId: c.id })}
                            >
                              Cobrar
                            </button>
                          )}
                          <button
                            type="button"
                            className="btn sm"
                            onClick={() => openFicha(c.id)}
                          >
                            Ficha
                          </button>
                          {waUrl ? (
                            <a
                              href={waUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn sm wa"
                            >
                              WhatsApp
                            </a>
                          ) : (
                            <button
                              type="button"
                              className="btn sm"
                              disabled
                              title="Sin teléfono cargado"
                            >
                              WhatsApp
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty">
            {totalClientsCount
              ? "No hay clientes en este filtro."
              : isAdmin
                ? "Todavía no hay clientes. Cargá el primero con el botón + Cliente."
                : "Todavía no tenés marcas asignadas."}
          </div>
        )}

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={filteredRows.length}
          pageSize={pageSize}
          onPageChange={setPage}
        />
      </section>

      {canViewFinancialSummary && (
        <UpcomingDueModal
          open={upcomingModalOpen}
          items={upcomingDueItems}
          onClose={() => setUpcomingModalOpen(false)}
          onOpenFicha={openFicha}
        />
      )}
    </>
  );
}
