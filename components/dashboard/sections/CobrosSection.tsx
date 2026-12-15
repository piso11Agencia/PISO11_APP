"use client";

import { ClientRowCard } from "@/components/dashboard/ClientRowCard";
import { DashboardBanner } from "@/components/dashboard/DashboardBanner";
import { useDashboard } from "@/components/dashboard/DashboardProvider";
import { FxQuoteBadge } from "@/components/dashboard/FxQuoteBadge";
import { Pagination } from "@/components/dashboard/Pagination";
import { usePaymentsView } from "@/hooks/usePaymentsView";
import { useTodayStr } from "@/hooks/useTodayStr";
import {
  computeDueAlertFromStatus,
  dLabel,
  fmt,
  nameOf,
  ymLabel,
} from "@/lib/dashboard/calculations";

export function CobrosSection() {
  const {
    ym,
    clients,
    stats,
    pendingRows,
    paginatedPendingRows,
    pendingPage,
    pendingTotalPages,
    setPendingPage,
    payments,
    paginatedPayments,
    paymentsPage,
    paymentsTotalPages,
    setPaymentsPage,
    pageSize,
    openFicha,
    openPaymentForm,
    handleExportCsv,
  } = usePaymentsView();
  const { data, canEdit } = useDashboard();
  const canEditPayments = canEdit("cobranzas");
  const today = useTodayStr();

  return (
    <>
      <DashboardBanner />

      <div className="head">
        <h2>Cobros de {ymLabel(ym)}</h2>
        <div className="btns">
          <button type="button" className="btn" onClick={handleExportCsv}>
            Exportar CSV
          </button>
          {canEditPayments && (
            <button
              type="button"
              className="btn pri"
              onClick={() => openPaymentForm()}
            >
              + Registrar cobro
            </button>
          )}
        </div>
      </div>

      <FxQuoteBadge />

      <div className="tiles">
        <div className="tile">
          <small>Previsto</small>
          <b>{fmt(stats.exp)}</b>
        </div>
        <div className="tile ok">
          <small>Cobrado en el mes</small>
          <b>{fmt(stats.col)}</b>
        </div>
        <div className={`tile${stats.pend > 0 ? " bad" : ""}`}>
          <small>Falta cobrar</small>
          <b>{fmt(stats.pend)}</b>
        </div>
      </div>

      <section className="card">
        <h3>Pendientes</h3>
        <div className="list">
          {paginatedPendingRows.length ? (
            paginatedPendingRows.map((row) => (
              <ClientRowCard
                key={row.c.id}
                row={row}
                ym={ym}
                alert={
                  today
                    ? computeDueAlertFromStatus(
                        row.c,
                        ym,
                        row.s,
                        data.settings.usdRate,
                        today
                      )
                    : undefined
                }
                isAdmin={canEditPayments}
                onOpenFicha={openFicha}
                onCollect={(clientId) => openPaymentForm({ clientId })}
              />
            ))
          ) : (
            <div className="empty">No hay cobros pendientes en este mes.</div>
          )}
        </div>

        <Pagination
          currentPage={pendingPage}
          totalPages={pendingTotalPages}
          totalItems={pendingRows.length}
          pageSize={pageSize}
          onPageChange={setPendingPage}
        />
      </section>

      <section className="card">
        <h3>Cobros registrados</h3>
        <div className="tablewrap">
          <table>
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Cliente</th>
                <th>Concepto</th>
                <th>Medio</th>
                <th>Comprobante</th>
                <th className="r">Monto</th>
              </tr>
            </thead>
            <tbody>
              {paginatedPayments.length ? (
                paginatedPayments.map((p) => (
                  <tr
                    key={p.id}
                    className={canEditPayments ? "click" : undefined}
                    onClick={
                      canEditPayments
                        ? () => openPaymentForm({ payment: p })
                        : undefined
                    }
                  >
                    <td>{dLabel(p.date)}</td>
                    <td>{nameOf(clients, p.clientId)}</td>
                    <td>{p.concept || ""}</td>
                    <td>{p.method || ""}</td>
                    <td>{p.invoice || ""}</td>
                    <td className="r">{fmt(p.amount, p.currency)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="empty">
                    Todavía no hay cobros en este mes.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          currentPage={paymentsPage}
          totalPages={paymentsTotalPages}
          totalItems={payments.length}
          pageSize={pageSize}
          onPageChange={setPaymentsPage}
        />
      </section>
    </>
  );
}
