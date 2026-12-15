import { VENDER_ONLINE_PLATFORMS } from "@/constants/landing-pages";

export function SellOnlinePlatformsSection() {
  return (
    <section className="x-sec">
      <div className="w">
        <h2>Plataformas con las que trabajamos</h2>
        <p className="sub">
          No son de Piso 11: son herramientas de terceros. Te ayudamos a elegir,
          configurar y conectar la que te convenga.
        </p>
        <div className="x-gr">
          {VENDER_ONLINE_PLATFORMS.map((platform) => (
            <a
              key={platform.href}
              className="x-card"
              href={platform.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              <h3>{platform.title}</h3>
              <p>{platform.description}</p>
              <span className="m">{platform.ctaLabel}</span>
            </a>
          ))}
        </div>
        <p className="x-note2" style={{ marginTop: 14 }}>
          Condiciones, funciones y costos los define cada plataforma y pueden
          cambiar. Consultalos en su sitio.
        </p>
      </div>
    </section>
  );
}
