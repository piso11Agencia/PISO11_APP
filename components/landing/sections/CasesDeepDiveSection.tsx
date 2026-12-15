import Link from "next/link";
import { CASOS_DEEP_DIVES } from "@/constants/landing-pages";

export function CasesDeepDiveSection() {
  return (
    <section className="x-sec alt">
      <div className="w">
        <h2>
          Lo que casi nadie te cuenta: la parte que hace rendir a la publicidad
        </h2>
        <p className="t">
          Antes de gastar en anuncios, hay tres cosas que casi nadie revisa y
          que deciden el resultado. Las ordenamos nosotros.
        </p>
        {CASOS_DEEP_DIVES.map((item) => (
          <div key={item.href} className="x-cs">
            <h3>{item.title}</h3>
            <div className="x-flow">
              {item.columns.map((col) => (
                <div key={col.heading}>
                  <h4>{col.heading}</h4>
                  <p>{col.body}</p>
                </div>
              ))}
            </div>
            <p style={{ marginTop: 12 }}>
              <Link
                href={item.href}
                style={{ color: "#B8FF1F", fontWeight: 800 }}
              >
                Ver el detalle →
              </Link>
            </p>
          </div>
        ))}
        <div className="x-note" style={{ marginTop: 28 }}>
          Las decisiones finales sobre accesos, cuentas y revisiones las toma
          cada plataforma. Acompañamos con experiencia y orden, sin prometer un
          resultado puntual.
        </div>
      </div>
    </section>
  );
}
