import { CASOS_STATS } from "@/constants/landing-pages";

export function CasesMetricsSection() {
  return (
    <section className="x-sec">
      <div className="w">
        <h2>Lo que pasa cuando medimos bien</h2>
        <p className="sub">
          Resultados de una cuenta de un negocio gastronómico de Tucumán,
          trimestre julio a septiembre de 2026.
        </p>
        <div className="x-stats">
          {CASOS_STATS.map((stat) => (
            <div key={stat.value} className="x-stat">
              <b>{stat.value}</b>
              <span>{stat.label}</span>
              <small>{stat.note}</small>
            </div>
          ))}
        </div>
        <p className="x-note2" style={{ marginTop: 14 }}>
          Datos de la cuenta publicitaria, atribución de Meta. Cada negocio es
          distinto: los resultados dependen del rubro, la inversión y la oferta.
        </p>
      </div>
    </section>
  );
}
