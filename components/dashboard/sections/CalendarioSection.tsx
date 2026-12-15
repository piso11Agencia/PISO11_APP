"use client";

import { DashboardBanner } from "@/components/dashboard/DashboardBanner";
import { useCalendarView } from "@/hooks/useCalendarView";
import { DIAS_CORTOS, fmt, fmtK } from "@/lib/dashboard/calculations";

export function CalendarioSection() {
  const { firstDayOffset, days, nod, openFicha } = useCalendarView();

  return (
    <>
      <DashboardBanner />

      <div className="head">
        <h2>Calendario de cobros</h2>
        <div
          className="meta"
          style={{ color: "var(--muted)", fontSize: 13 }}
        >
          Verde: cobrado. Rosa: vencido sin cobrar.
        </div>
      </div>

      <section className="card">
        <div className="cal">
          {DIAS_CORTOS.map((d) => (
            <div key={d} className="dh">
              {d}
            </div>
          ))}

          {Array.from({ length: firstDayOffset }, (_, i) => (
            <div key={`off-${i}`} className="d off" />
          ))}

          {days.map((dayItem) => (
            <div
              key={dayItem.day}
              className={`d${dayItem.isToday ? " today" : ""}`}
            >
              <div className="n">
                <b>{dayItem.day}</b>
                <span>{dayItem.total ? fmtK(dayItem.total) : ""}</span>
              </div>
              {dayItem.events.map((ev, idx) => (
                <button
                  key={`${ev.c.id}-${idx}`}
                  type="button"
                  className={`ev ${ev.cls}`}
                  title={`${ev.c.name} · ${fmt(ev.amt, ev.c.currency)}`}
                  onClick={() => openFicha(ev.c.id)}
                >
                  {ev.c.name}
                </button>
              ))}
            </div>
          ))}
        </div>
      </section>

      {nod.length > 0 && (
        <section className="card">
          <h3>Clientes sin día de cobro definido</h3>
          <div className="chips">
            {nod.map((c) => (
              <button
                key={c.id}
                type="button"
                className="chipbtn"
                onClick={() => openFicha(c.id)}
              >
                {c.name}
              </button>
            ))}
          </div>
          <div
            className="meta"
            style={{ color: "var(--muted)", fontSize: 13 }}
          >
            Abrí la ficha y tocá Editar para asignar el día. Los acuerdos por
            servicio no tienen fecha fija.
          </div>
        </section>
      )}
    </>
  );
}
