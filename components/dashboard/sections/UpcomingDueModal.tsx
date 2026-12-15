"use client";

import {
  TRAFFIC_LIGHT_CLASS,
  dLabel,
  fmt,
  type DueAlertInfo,
} from "@/lib/dashboard/calculations";
import { buildClientWhatsAppUrl } from "@/lib/dashboard/whatsapp";
import type { ClientRecord } from "@/lib/schemas/domain";

export interface UpcomingDueItem {
  client: ClientRecord;
  pendingAmount: number;
  alert: DueAlertInfo;
}

interface UpcomingDueModalProps {
  open: boolean;
  items: UpcomingDueItem[];
  onClose: () => void;
  onOpenFicha: (clientId: string) => void;
}

export function UpcomingDueModal({
  open,
  items,
  onClose,
  onOpenFicha,
}: UpcomingDueModalProps) {
  if (!open) return null;

  return (
    <div
      className="overlay m2"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="upcoming-due-title"
        style={{ maxWidth: 720, width: "100%" }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
            marginBottom: 12,
          }}
        >
          <h3 id="upcoming-due-title" style={{ margin: 0 }}>
            Próximos vencimientos (5 días)
          </h3>
          <button type="button" className="btn sm" onClick={onClose}>
            Cerrar
          </button>
        </div>

        {items.length === 0 ? (
          <div className="empty">
            No hay clientes con vencimientos en los próximos 5 días.
          </div>
        ) : (
          <div className="tablewrap">
            <table>
              <thead>
                <tr>
                  <th>Cliente / Negocio</th>
                  <th>Contacto y teléfono</th>
                  <th className="r">Pendiente</th>
                  <th>Vencimiento</th>
                  <th>Urgencia</th>
                  <th className="r">Acción</th>
                </tr>
              </thead>
              <tbody>
                {items.map(({ client, pendingAmount, alert }) => {
                  const waUrl = buildClientWhatsAppUrl(client, alert);
                  const contactText = [client.contact, client.phone]
                    .filter(Boolean)
                    .join(" · ");

                  return (
                    <tr key={client.id}>
                      <td>
                        <button
                          type="button"
                          className="btn sm"
                          style={{
                            border: "none",
                            background: "transparent",
                            padding: 0,
                            fontWeight: 600,
                            textAlign: "left",
                          }}
                          onClick={() => {
                            onClose();
                            onOpenFicha(client.id);
                          }}
                        >
                          {client.name}
                        </button>
                      </td>
                      <td style={{ color: "var(--muted)", fontSize: 13 }}>
                        {contactText || "Sin datos de contacto"}
                      </td>
                      <td className="r">{fmt(pendingAmount)}</td>
                      <td>{dLabel(alert.dueDate)}</td>
                      <td>
                        <span
                          className={`pill ${TRAFFIC_LIGHT_CLASS[alert.trafficLight]}`}
                        >
                          {alert.statusLabel}
                        </span>
                      </td>
                      <td className="r">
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
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
