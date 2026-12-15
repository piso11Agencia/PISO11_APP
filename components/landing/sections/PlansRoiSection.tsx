import { PLANES_ROI_STEPS } from "@/constants/landing-pages";

export function PlansRoiSection() {
  return (
    <section className="x-sec">
      <div className="w">
        <h2>Un servicio que se paga solo</h2>
        <p className="sub">
          La gestión de marketing no es un gasto más: se mide contra lo que
          vende. Un negocio gastronómico de Tucumán que gestionamos sostuvo
          entre $12 y $21 de ventas por cada $1 invertido durante 3 meses.
        </p>
        <div className="x-flow">
          {PLANES_ROI_STEPS.map((step) => (
            <div key={step.label}>
              <h4>{step.label}</h4>
              <p>
                <b style={{ fontSize: "1.8rem", color: step.highlightColor }}>
                  {step.highlightValue}
                </b>
                <br />
                {step.description}
              </p>
            </div>
          ))}
        </div>
        <p className="x-note2" style={{ marginTop: 12 }}>
          Ejemplo ilustrativo basado en el rango observado en una cuenta de
          gastronomía. Los resultados dependen del rubro, la oferta y la
          inversión, y no están garantizados.
        </p>
      </div>
    </section>
  );
}
