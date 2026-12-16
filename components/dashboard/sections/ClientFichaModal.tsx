"use client";

import Link from "next/link";
import { useDashboard } from "@/components/dashboard/DashboardProvider";
import { OTHER_PLAN_VALUE } from "@/constants/dashboard";
import { useTodayStr } from "@/hooks/useTodayStr";
import {
  CICLOS,
  DIAS_LARGO,
  ESTADOS,
  TRAFFIC_LIGHT_CLASS,
  computeDueAlertFromStatus,
  dLabel,
  fmt,
  roasTxt,
  stOf,
  sumPay,
  termAt,
  termsOf,
  toARS,
  ymLabel,
} from "@/lib/dashboard/calculations";
import { buildClientWhatsAppUrl } from "@/lib/dashboard/whatsapp";
import { saveFile } from "@/lib/dashboard/exporters";
import {
  clientFichaFilename,
  generateClientFichaPdf,
} from "@/lib/dashboard/pdf";
import { removeClientTerm } from "@/lib/firebase/firestore";

export function ClientFichaModal() {
  const {
    data,
    role,
    canView,
    canEdit,
    modal,
    closeFicha,
    openPaymentForm,
    openTermForm,
    openClientForm,
    openCampaignForm,
    askConfirm,
    showToast,
  } = useDashboard();
  const canEditClients = canEdit("clientes");
  const canEditPayments = canEdit("cobranzas");
  const canViewPayments = role !== "CLIENTE" && canView("cobranzas");
  const canViewCampaigns = canView("campanas");
  const canEditCampaigns = canEdit("campanas");

  const client = modal.fichaClientId
    ? data.clients.find((c) => c.id === modal.fichaClientId)
    : undefined;

  const today = useTodayStr();
  if (!client || !today) return null;
  const cm = today.slice(0, 7);
  const usdRate = data.settings.usdRate;
  const st = stOf(client, cm, data.payments, usdRate, today);
  const dueAlert = computeDueAlertFromStatus(client, cm, st, usdRate, today);
  const waUrl = buildClientWhatsAppUrl(client, dueAlert);
  const cur = termAt(client, today);
  const tl = termsOf(client).slice().reverse();

  const pays = data.payments
    .filter((p) => p.clientId === client.id)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const camps = data.campaigns
    .filter((x) => x.clientId === client.id)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const gastos = data.expenses.filter((x) => x.clientId === client.id);

  const sp = camps.reduce(
    (s, x) => s + toARS(x.spend, x.currency, usdRate),
    0
  );
  const rv = camps.reduce(
    (s, x) => s + toARS(x.revenue, x.currency, usdRate),
    0
  );

  const dia = client.payDay
    ? `Día ${client.payDay} del mes`
    : client.payWeekday !== "" && client.payWeekday != null
      ? `${DIAS_LARGO[Number(client.payWeekday)]}, cada semana`
      : "Sin definir";

  const hasValidUrl = Boolean(
    client.agreementUrl && /^https:\/\//i.test(client.agreementUrl)
  );

  const metaText =
    [
      client.origin ? `Origen: ${client.origin}` : "",
      client.contact || "",
      client.email || "",
      client.phone || "",
    ]
      .filter(Boolean)
      .join(" · ") || "Sin datos de contacto";

  const handleDownloadPdf = () => {
    const blob = generateClientFichaPdf({
      client,
      payments: data.payments,
      campaigns: data.campaigns,
      usdRate,
      today,
    });
    saveFile(clientFichaFilename(client.name), blob);
  };

  const handleDeleteTerm = (sortedIndex: number) => {
    askConfirm(
      "¿Quitar este acuerdo del historial?",
      async () => {
        try {
          await removeClientTerm(client.id, client.terms, sortedIndex);
          showToast("Acuerdo quitado");
        } catch (err) {
          showToast(
            err instanceof Error
              ? err.message
              : "No se pudo quitar el acuerdo."
          );
        }
      },
      "Quitar"
    );
  };

  return (
    <div
      className="overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeFicha();
      }}
    >
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-label={`Ficha de ${client.name}`}
      >
        <div className="fhead">
          <div>
            <h3>{client.name}</h3>
            <div className="meta" style={{ color: "var(--muted)" }}>
              {metaText}
            </div>
          </div>
          <div
            className="act"
            style={{ display: "flex", gap: 6, alignItems: "center" }}
          >
            <span className={`pill ${TRAFFIC_LIGHT_CLASS[dueAlert.trafficLight]}`}>
              {dueAlert.statusLabel}
            </span>
            {dueAlert.dueDate && (
              <span className="pill p-na">Vence {dLabel(dueAlert.dueDate)}</span>
            )}
            {role !== "CLIENTE" &&
              (waUrl ? (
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
              ))}
            {client.status === "nuevo" && (
              <span className="pill p-new">Nuevo</span>
            )}
            {(client.status === "saliente" || client.status === "pausado") && (
              <span className="pill p-out">{ESTADOS[client.status]}</span>
            )}
            <button
              type="button"
              className="btn sm"
              aria-label="Cerrar ficha"
              onClick={closeFicha}
            >
              Cerrar
            </button>
          </div>
        </div>

        <div className="btns">
          {canEditPayments && (
            <button
              type="button"
              className="btn pri"
              onClick={() => openPaymentForm({ clientId: client.id })}
            >
              Registrar cobro
            </button>
          )}
          {canEditClients && (
            <>
              <button
                type="button"
                className="btn"
                onClick={() => openTermForm(client.id)}
              >
                Nuevo acuerdo o aumento
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => openClientForm(client)}
              >
                Editar
              </button>
            </>
          )}
          <button type="button" className="btn" onClick={handleDownloadPdf}>
            Descargar ficha en PDF
          </button>
          <Link
            className="btn"
            href={`/gestion/marcas/${client.id}`}
            onClick={closeFicha}
          >
            Workspace de marca
          </Link>
          <Link
            className="btn"
            href={`/gestion/chat?clientId=${client.id}`}
            onClick={closeFicha}
          >
            Chat IA
          </Link>
        </div>

        <div className="kv">
          <div>
            <small>Acuerdo vigente</small>
            <b>
              {cur
                ? `${fmt(cur.fee, client.currency)} · ${CICLOS[cur.cycle]?.l ?? ""}`
                : "Sin acuerdo"}
            </b>
          </div>
          <div>
            <small>Día de cobro</small>
            <b>{dia}</b>
          </div>
          <div>
            <small>{ymLabel(cm)}</small>
            <b>
              {fmt(st.col)} de {fmt(st.exp)}
            </b>
          </div>
          <div>
            <small>Cobrado en total</small>
            <b>{fmt(sumPay(pays, usdRate))}</b>
          </div>
          <div>
            <small>ROAS acumulado</small>
            <b>{roasTxt(rv, sp)}</b>
          </div>
          <div>
            <small>Alta</small>
            <b>
              {dLabel(client.startDate)}
              {client.endDate ? ` · baja ${dLabel(client.endDate)}` : ""}
            </b>
          </div>
        </div>

        {(client.planId || client.planName || client.planCustomDetail) && (
          <div className="sec">
            <h4>Plan / Servicio</h4>
            {client.planId === OTHER_PLAN_VALUE ? (
              <div>
                <span className="pill p-new">Acuerdo personalizado</span>
                {client.planCustomDetail && (
                  <div style={{ whiteSpace: "pre-wrap", marginTop: 6 }}>
                    {client.planCustomDetail}
                  </div>
                )}
              </div>
            ) : (
              <div>{client.planName || client.planId}</div>
            )}
          </div>
        )}

        {client.services && (
          <div className="sec">
            <h4>Qué incluye</h4>
            <div style={{ whiteSpace: "pre-wrap" }}>{client.services}</div>
          </div>
        )}

        <div className="sec">
          <h4>Acuerdo firmado</h4>
          <div>
            {hasValidUrl ? (
              <a
                href={client.agreementUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Abrir el acuerdo firmado
              </a>
            ) : (
              <span style={{ color: "var(--muted)" }}>
                Todavía no hay un link cargado. Pegalo en Editar.
              </span>
            )}
          </div>
        </div>

        <div className="sec">
          <h4>Historial de acuerdos y aumentos</h4>
          <div className="tablewrap">
            <table>
              <thead>
                <tr>
                  <th>Desde</th>
                  <th className="r">Valor</th>
                  <th>Frecuencia</th>
                  <th>Nota</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {tl.length ? (
                  tl.map((t, i) => (
                    <tr key={`${t.from}-${i}`}>
                      <td>
                        {dLabel(t.from)}
                        {cur && t.from === cur.from ? (
                          <>
                            {" "}
                            <span className="pill p-ok">Vigente</span>
                          </>
                        ) : t.from > today ? (
                          <>
                            {" "}
                            <span className="pill p-prog">Futuro</span>
                          </>
                        ) : null}
                      </td>
                      <td className="r">{fmt(t.fee, client.currency)}</td>
                      <td>{CICLOS[t.cycle]?.l ?? ""}</td>
                      <td>{t.note || ""}</td>
                      <td>
                        {canEditClients && (
                          <button
                            type="button"
                            className="btn sm danger"
                            aria-label="Quitar acuerdo"
                            onClick={() => handleDeleteTerm(tl.length - 1 - i)}
                          >
                            Quitar
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="empty">
                      Sin acuerdos cargados.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {canViewPayments && (
          <div className="sec">
            <h4>Cobros</h4>
            <div className="tablewrap">
              <table>
                <thead>
                  <tr>
                    <th>Fecha</th>
                    <th>Concepto</th>
                    <th>Medio</th>
                    <th>Comprobante</th>
                    <th className="r">Monto</th>
                  </tr>
                </thead>
                <tbody>
                  {pays.length ? (
                    pays.slice(0, 12).map((p) => (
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
                        <td>{p.concept || ""}</td>
                        <td>{p.method || ""}</td>
                        <td>{p.invoice || ""}</td>
                        <td className="r">{fmt(p.amount, p.currency)}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="empty">
                        Todavía no hay cobros registrados.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {canViewCampaigns && (
          <div className="sec">
            <h4>
              Campañas
              {canEditCampaigns && (
                <button
                  type="button"
                  className="btn sm"
                  onClick={() => openCampaignForm({ clientId: client.id })}
                >
                  + Campaña
                </button>
              )}
            </h4>
            {camps.length ? (
              <div className="tablewrap">
                <table>
                  <thead>
                    <tr>
                      <th>Fecha</th>
                      <th>Campaña</th>
                      <th>Plataforma</th>
                      <th className="r">Inversión</th>
                      <th className="r">Ventas</th>
                      <th className="r">ROAS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {camps.slice(0, 12).map((x) => (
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
                        <td>{x.name || ""}</td>
                        <td>{x.platform || ""}</td>
                        <td className="r">{fmt(x.spend, x.currency)}</td>
                        <td className="r">{fmt(x.revenue, x.currency)}</td>
                        <td className="r">
                          {roasTxt(
                            toARS(x.revenue, x.currency, usdRate),
                            toARS(x.spend, x.currency, usdRate)
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="empty">Sin campañas cargadas.</div>
            )}
          </div>
        )}

        {canViewPayments && gastos.length > 0 && (
          <div className="sec">
            <h4>Gastos asignados a este cliente</h4>
            <div>
              {fmt(
                gastos.reduce(
                  (s, x) => s + toARS(x.amount, x.currency, usdRate),
                  0
                )
              )}{" "}
              en {gastos.length} registro{gastos.length === 1 ? "" : "s"}
            </div>
          </div>
        )}

        {client.notes && (
          <div className="sec">
            <h4>Notas internas</h4>
            <div style={{ whiteSpace: "pre-wrap" }}>{client.notes}</div>
          </div>
        )}
      </div>
    </div>
  );
}
