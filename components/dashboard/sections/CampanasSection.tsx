"use client";

import { DashboardBanner } from "@/components/dashboard/DashboardBanner";
import { useDashboard } from "@/components/dashboard/DashboardProvider";
import { useCampaignsView } from "@/hooks/useCampaignsView";
import {
  dLabel,
  fmt,
  nameOf,
  roasTxt,
  toARS,
  ymLabel,
} from "@/lib/dashboard/calculations";

function RoasBadge({ rev, spend }: { rev: number; spend: number }) {
  if (spend <= 0) return <>-</>;
  const v = rev / spend;
  const cls = v < 1 ? "p-pend" : v < 2 ? "p-parcial" : "p-ok";
  return <span className={`pill ${cls}`}>{roasTxt(rev, spend)}</span>;
}

export function CampanasSection() {
  const { ym, usdRate, clients, campaigns, totals, openCampaignForm } =
    useCampaignsView();
  const { canEdit } = useDashboard();
  const canEditCampaigns = canEdit("campanas");

  return (
    <>
      <DashboardBanner />

      <div className="head">
        <h2>Campañas de {ymLabel(ym)}</h2>
        {canEditCampaigns && (
          <div className="btns">
            <button
              type="button"
              className="btn pri"
              onClick={() => openCampaignForm()}
            >
              + Registrar campaña
            </button>
          </div>
        )}
      </div>

      <div className="tiles">
        <div className="tile">
          <small>Inversión de los clientes</small>
          <b>{fmt(totals.spend)}</b>
          <span className="sub">la pagan a la plataforma</span>
        </div>
        <div className="tile">
          <small>Ventas generadas</small>
          <b>{fmt(totals.revenue)}</b>
        </div>
        <div className="tile ok">
          <small>ROAS</small>
          <b>{roasTxt(totals.revenue, totals.spend)}</b>
          <span className="sub">ventas sobre inversión</span>
        </div>
        <div className="tile">
          <small>Costo por consulta</small>
          <b>{totals.leads > 0 ? fmt(totals.spend / totals.leads) : "-"}</b>
          <span className="sub">{totals.leads} consultas</span>
        </div>
      </div>

      <div className="grid2">
        <section className="card">
          <h3>Detalle por campaña</h3>
          <div className="tablewrap">
            <table>
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Cliente</th>
                  <th>Campaña</th>
                  <th>Plataforma</th>
                  <th>Canal</th>
                  <th className="r">Inversión</th>
                  <th className="r">Ventas</th>
                  <th className="r">ROAS</th>
                </tr>
              </thead>
              <tbody>
                {campaigns.length ? (
                  campaigns.map((x) => (
                    <tr
                      key={x.id}
                      className={canEditCampaigns ? "click" : undefined}
                      onClick={
                        canEditCampaigns
                          ? () => openCampaignForm({ campaign: x })
                          : undefined
                      }
                    >
                      <td>{dLabel(x.date)}</td>
                      <td>{nameOf(clients, x.clientId)}</td>
                      <td>{x.name || ""}</td>
                      <td>{x.platform || ""}</td>
                      <td>{x.channel || ""}</td>
                      <td className="r">{fmt(x.spend, x.currency)}</td>
                      <td className="r">{fmt(x.revenue, x.currency)}</td>
                      <td className="r">
                        <RoasBadge
                          rev={toARS(x.revenue, x.currency, usdRate)}
                          spend={toARS(x.spend, x.currency, usdRate)}
                        />
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={8} className="empty">
                      Todavía no hay campañas en este mes. Cargá la inversión y
                      las ventas para ver el ROAS.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="card">
          <h3>ROAS por plataforma</h3>
          {totals.platforms.length ? (
            <div className="list">
              {totals.platforms.map((p) => (
                <div
                  key={p.platform}
                  className="hbar"
                  style={{ gridTemplateColumns: "1fr auto" }}
                >
                  <span>{p.platform}</span>
                  <b>
                    <RoasBadge rev={p.revenue} spend={p.spend} />
                  </b>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty">Sin datos en este período.</div>
          )}
        </section>
      </div>
    </>
  );
}
