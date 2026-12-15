"use client";

import { DashboardBanner } from "@/components/dashboard/DashboardBanner";
import { FxQuoteBadge } from "@/components/dashboard/FxQuoteBadge";
import { PROJECTION_MONTH_OPTIONS } from "@/constants/dashboard";
import { useProjectionView } from "@/hooks/useProjectionView";
import { fmt, ymLabel } from "@/lib/dashboard/calculations";

export function ProyeccionSection() {
  const {
    months,
    setMonths,
    pct,
    setPct,
    every,
    setEvery,
    gastosValue,
    setGastosInput,
    result,
    maxBar,
    totalIncome,
    totalNet,
  } = useProjectionView();

  return (
    <>
      <DashboardBanner />

      <div className="head">
        <h2>Proyección de facturación</h2>
      </div>

      <FxQuoteBadge />

      <section className="card">
        <div
          className="fgrid"
          style={{
            gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
          }}
        >
          <label className="fld">
            <span>Meses a proyectar</span>
            <select
              value={months}
              onChange={(e) => setMonths(Number(e.target.value))}
            >
              {PROJECTION_MONTH_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <label className="fld">
            <span>Aumento general (%)</span>
            <input
              type="number"
              step="any"
              inputMode="decimal"
              value={pct}
              onChange={(e) => setPct(e.target.value)}
            />
          </label>

          <label className="fld">
            <span>Se aplica cada (meses)</span>
            <input
              type="number"
              min={1}
              step={1}
              inputMode="numeric"
              value={every}
              onChange={(e) => setEvery(e.target.value)}
            />
          </label>

          <label className="fld">
            <span>Gastos mensuales estimados</span>
            <input
              type="number"
              step="any"
              inputMode="decimal"
              value={gastosValue}
              onChange={(e) => setGastosInput(e.target.value)}
            />
            <small>
              Por defecto, el promedio de los últimos 3 meses con gastos.
            </small>
          </label>
        </div>

        <div
          className="meta"
          style={{ color: "var(--muted)", fontSize: 13 }}
        >
          El aumento general se suma solo a los clientes sin un acuerdo nuevo ya
          cargado. Los acuerdos con fecha futura en cada ficha cuentan tal cual.
          Los clientes salientes y pausados dejan de sumar.
        </div>
      </section>

      <div className="tiles">
        <div className="tile">
          <small>Ingresos previstos</small>
          <b>{fmt(totalIncome)}</b>
          <span className="sub">en {result.out.length} meses</span>
        </div>
        <div className="tile">
          <small>Gastos estimados</small>
          <b>{fmt(result.g * result.out.length)}</b>
        </div>
        <div className={`tile ${totalNet < 0 ? "bad" : "ok"}`}>
          <small>Resultado proyectado</small>
          <b>{fmt(totalNet)}</b>
        </div>
      </div>

      <section className="card">
        <h3>Mes por mes</h3>
        <div className="pbars">
          {result.out.map((o) => (
            <div key={o.ym} className="prow">
              <span>
                {ymLabel(o.ym).slice(0, 3)} {o.ym.slice(2, 4)}
              </span>
              <div className="tr">
                <i
                  className="i-in"
                  style={{
                    width: `${Math.max(1, Math.round((o.inc / maxBar) * 100))}%`,
                  }}
                />
                <i
                  className="i-out"
                  style={{
                    width: `${Math.max(1, Math.round((o.g / maxBar) * 100))}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="foot">
          <span>
            <i
              className="i-in"
              style={{
                display: "inline-block",
                width: 12,
                height: 8,
                borderRadius: 4,
              }}
            />{" "}
            Ingresos
          </span>
          <span>
            <i
              className="i-out"
              style={{
                display: "inline-block",
                width: 12,
                height: 8,
                borderRadius: 4,
              }}
            />{" "}
            Gastos
          </span>
        </div>

        <div className="tablewrap">
          <table>
            <thead>
              <tr>
                <th>Mes</th>
                <th className="r">Ingresos</th>
                <th className="r">Gastos</th>
                <th className="r">Resultado</th>
                <th className="r">Acumulado</th>
              </tr>
            </thead>
            <tbody>
              {result.out.map((o) => (
                <tr key={o.ym}>
                  <td>{ymLabel(o.ym)}</td>
                  <td className="r">{fmt(o.inc)}</td>
                  <td className="r">{fmt(o.g)}</td>
                  <td className="r">{fmt(o.net)}</td>
                  <td className="r">{fmt(o.acc)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
