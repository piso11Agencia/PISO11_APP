"use client";

import { DashboardBanner } from "@/components/dashboard/DashboardBanner";
import { useDashboard } from "@/components/dashboard/DashboardProvider";
import { FxQuoteBadge } from "@/components/dashboard/FxQuoteBadge";
import { HorizontalBars } from "@/components/dashboard/HorizontalBars";
import { useExpensesView } from "@/hooks/useExpensesView";
import { dLabel, fmt, fmtK, nameOf, ymLabel } from "@/lib/dashboard/calculations";

export function GastosSection() {
  const {
    ym,
    clients,
    expenses,
    total,
    categoryItems,
    openExpenseForm,
    handleExportCsv,
  } = useExpensesView();
  const { canEdit } = useDashboard();
  const canEditExpenses = canEdit("gastos");

  return (
    <>
      <DashboardBanner />

      <div className="note">
        Acá van solo los gastos de la agencia. La inversión que los clientes
        pagan directo a Meta o Google se carga en Campañas y no se suma a los
        gastos.
      </div>

      <div className="head">
        <h2>Gastos de {ymLabel(ym)}</h2>
        <div className="btns">
          <button type="button" className="btn" onClick={handleExportCsv}>
            Exportar CSV
          </button>
          {canEditExpenses && (
            <button
              type="button"
              className="btn pri"
              onClick={() => openExpenseForm()}
            >
              + Registrar gasto
            </button>
          )}
        </div>
      </div>

      <FxQuoteBadge />

      <div className="grid2">
        <section className="card">
          <h3>Detalle</h3>
          <div className="tablewrap">
            <table>
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Categoría</th>
                  <th>Cliente</th>
                  <th>Detalle</th>
                  <th className="r">Monto</th>
                </tr>
              </thead>
              <tbody>
                {expenses.length ? (
                  expenses.map((x) => (
                    <tr
                      key={x.id}
                      className={canEditExpenses ? "click" : undefined}
                      onClick={
                        canEditExpenses ? () => openExpenseForm(x) : undefined
                      }
                    >
                      <td>{dLabel(x.date)}</td>
                      <td>{x.category || ""}</td>
                      <td>
                        {x.clientId ? nameOf(clients, x.clientId) : "General"}
                      </td>
                      <td>{x.note || ""}</td>
                      <td className="r">{fmt(x.amount, x.currency)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="empty">
                      Todavía no hay gastos en este mes.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="card">
          <h3>Total: {fmt(total)}</h3>
          <HorizontalBars items={categoryItems} formatValue={fmtK} />
        </section>
      </div>
    </>
  );
}
