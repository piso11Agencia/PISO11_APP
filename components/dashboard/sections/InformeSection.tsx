"use client";

import { DashboardBanner } from "@/components/dashboard/DashboardBanner";
import { FxQuoteBadge } from "@/components/dashboard/FxQuoteBadge";
import { HorizontalBars } from "@/components/dashboard/HorizontalBars";
import { REPORT_PRESETS } from "@/constants/dashboard";
import { useReportView } from "@/hooks/useReportView";
import {
  dLabel,
  fmt,
  fmtK,
  roasTxt,
  ymLabel,
} from "@/lib/dashboard/calculations";

export function InformeSection() {
  const {
    report,
    setFrom,
    setTo,
    applyPreset,
    openFicha,
    handleExportCsv,
    handleExportPdf,
  } = useReportView();

  return (
    <>
      <DashboardBanner />

      <div className="head">
        <h2>Informe por fechas</h2>
        <div className="btns">
          <button type="button" className="btn" onClick={handleExportCsv}>
            Detalle en CSV
          </button>
          <button type="button" className="btn pri" onClick={handleExportPdf}>
            Descargar informe en PDF
          </button>
        </div>
      </div>

      <FxQuoteBadge />

      <section className="card">
        <div className="fgrid">
          <label className="fld" htmlFor="rp_from">
            <span>Desde</span>
            <input
              id="rp_from"
              type="date"
              value={report.from}
              onChange={(e) => {
                if (e.target.value) setFrom(e.target.value);
              }}
            />
          </label>
          <label className="fld" htmlFor="rp_to">
            <span>Hasta</span>
            <input
              id="rp_to"
              type="date"
              value={report.to}
              onChange={(e) => {
                if (e.target.value) setTo(e.target.value);
              }}
            />
          </label>
        </div>

        <div className="chips">
          {REPORT_PRESETS.map((preset) => (
            <button
              key={preset.key}
              type="button"
              className="chipbtn"
              onClick={() => applyPreset(preset.key)}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </section>

      <div className="tiles">
        <div className="tile ok">
          <small>Cobrado</small>
          <b>{fmt(report.cobrado)}</b>
          <span className="sub">{report.pays.length} cobros</span>
        </div>
        <div className="tile">
          <small>Gastos de la agencia</small>
          <b>{fmt(report.gastos)}</b>
        </div>
        <div className="tile">
          <small>Cobrado menos gastos</small>
          <b>{fmt(report.neto)}</b>
        </div>
        <div className="tile">
          <small>Inversión de los clientes</small>
          <b>{fmt(report.spend)}</b>
          <span className="sub">la pagan a la plataforma</span>
        </div>
        <div className="tile">
          <small>Ventas generadas</small>
          <b>{fmt(report.rev)}</b>
        </div>
        <div className="tile">
          <small>ROAS</small>
          <b>{roasTxt(report.rev, report.spend)}</b>
        </div>
      </div>

      {report.months.length > 0 && (
        <section className="card">
          <h3>Meses completos del período</h3>
          <div className="tablewrap">
            <table>
              <thead>
                <tr>
                  <th>Mes</th>
                  <th className="r">Previsto</th>
                  <th className="r">Cobrado</th>
                  <th className="r">Pendiente</th>
                  <th className="r">Gastos</th>
                </tr>
              </thead>
              <tbody>
                {report.months.map((m) => (
                  <tr key={m.ym}>
                    <td>{ymLabel(m.ym)}</td>
                    <td className="r">{fmt(m.exp)}</td>
                    <td className="r">{fmt(m.col)}</td>
                    <td className="r">{fmt(m.pend)}</td>
                    <td className="r">{fmt(m.gastos)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section className="card">
        <h3>Por cliente</h3>
        <div className="tablewrap">
          <table>
            <thead>
              <tr>
                <th>Cliente</th>
                <th className="r">Cobros</th>
                <th className="r">Cobrado</th>
                <th className="r">Inversión</th>
                <th className="r">Ventas</th>
                <th className="r">ROAS</th>
              </tr>
            </thead>
            <tbody>
              {report.clients.length ? (
                report.clients.map((c) => (
                  <tr
                    key={c.id}
                    className="click"
                    onClick={() => openFicha(c.id)}
                  >
                    <td>{c.name}</td>
                    <td className="r">{c.n}</td>
                    <td className="r">{fmt(c.cob)}</td>
                    <td className="r">{fmt(c.sp)}</td>
                    <td className="r">{fmt(c.rv)}</td>
                    <td className="r">{roasTxt(c.rv, c.sp)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="empty">
                    Sin movimientos en el período.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid2">
        <section className="card">
          <h3>Gastos por categoría</h3>
          <HorizontalBars items={report.cats} formatValue={fmtK} />
        </section>

        <section className="card">
          <h3>Altas y bajas</h3>
          {report.nuevos.length || report.bajas.length ? (
            <div className="list">
              {report.nuevos.map((c) => (
                <div key={`new-${c.id}`}>
                  {c.name}{" "}
                  <span className="pill p-new">
                    Alta {dLabel(c.startDate)}
                  </span>
                </div>
              ))}
              {report.bajas.map((c) => (
                <div key={`out-${c.id}`}>
                  {c.name}{" "}
                  <span className="pill p-out">Baja {dLabel(c.endDate)}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty">Sin altas ni bajas en el período.</div>
          )}
        </section>
      </div>
    </>
  );
}
