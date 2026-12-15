import Link from "next/link";

export function AboutStorySection() {
  return (
    <section className="x-sec">
      <div className="w">
        <div className="x-gr two" style={{ alignItems: "center", gap: 40 }}>
          <img
            src="/img/nosotros.jpg"
            alt="Equipo de PISO 11"
            width={900}
            height={600}
            loading="lazy"
            style={{ width: "100%", borderRadius: 18, height: "auto" }}
          />
          <div>
            <h2>Quiénes somos</h2>
            <p className="t">
              PISO 11 es una agencia de marketing digital de San Miguel de
              Tucumán que trabaja con empresas de todo el país. La dirigen Ariel
              Suárez y Emanuel Cayata, socios fundadores.
            </p>
            <p className="t">
              Trabajamos con más de 30 negocios de educación, salud, industria y
              servicios, y somos partners de Meta, Google, Kommo y Oxso.
            </p>
            <div className="x-cta">
              <Link className="btn bl" href="/casos-de-exito/">
                Ver casos de éxito →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
