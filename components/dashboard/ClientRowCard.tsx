import {
  CICLOS,
  DIAS_LARGO,
  ESTADOS,
  STLAB,
  TRAFFIC_LIGHT_CLASS,
  dLabel,
  fmt,
  termAt,
  ymEnd,
  type DueAlertInfo,
  type MonthClientRow,
} from "@/lib/dashboard/calculations";

interface ClientRowCardProps {
  row: MonthClientRow;
  ym: string;
  alert?: DueAlertInfo;
  isAdmin: boolean;
  onOpenFicha: (clientId: string) => void;
  onCollect: (clientId: string) => void;
}

function getCobroText(row: MonthClientRow, ym: string): string {
  const c = row.c;
  const t = termAt(c, ymEnd(ym));
  if (!t) return "";
  if (t.cycle === "semanal") {
    return c.payWeekday !== "" && c.payWeekday != null
      ? `cobra los ${DIAS_LARGO[Number(c.payWeekday)].toLowerCase()}`
      : "cobra por semana";
  }
  if (t.cycle === "servicio") return "por servicio";
  return c.payDay ? `cobra el día ${c.payDay}` : "sin día de cobro";
}

export function ClientRowCard({
  row,
  ym,
  alert,
  isAdmin,
  onOpenFicha,
  onCollect,
}: ClientRowCardProps) {
  const { c, s } = row;
  const t = s.e.t;
  const acuerdo = t
    ? `${fmt(t.fee, c.currency)} ${(CICLOS[t.cycle] || CICLOS.mensual).l.split(" ")[0].toLowerCase()}`
    : "sin acuerdo";
  const cobro = getCobroText(row, ym);

  return (
    <div
      className={`crow s-${s.k}`}
      role="button"
      tabIndex={0}
      onClick={() => onOpenFicha(c.id)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpenFicha(c.id);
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
          {(c.status === "saliente" || c.status === "pausado") && (
            <>
              {" "}
              <span className="pill p-out">{ESTADOS[c.status]}</span>
            </>
          )}
        </div>
        <div className="meta">
          {acuerdo}
          {cobro ? ` · ${cobro}` : ""}
          {alert?.dueDate ? ` · vence ${dLabel(alert.dueDate)}` : ""}
        </div>
      </div>

      <div className="amts">
        <span>Previsto {fmt(s.exp)}</span>
        <span>Cobrado {fmt(s.col)}</span>
      </div>

      <div className="act">
        {alert ? (
          <span className={`pill ${TRAFFIC_LIGHT_CLASS[alert.trafficLight]}`}>
            {alert.statusLabel}
          </span>
        ) : (
          <span className={`pill p-${s.k}`}>{STLAB[s.k]}</span>
        )}
        {isAdmin && (s.k === "pend" || s.k === "parcial") && (
          <button
            type="button"
            className="btn sm pri"
            onClick={(e) => {
              e.stopPropagation();
              onCollect(c.id);
            }}
          >
            Cobrar
          </button>
        )}
      </div>
    </div>
  );
}
