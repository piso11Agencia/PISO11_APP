import Link from "next/link";

export function AboutSection() {
  return (
    <section className="light" id="nosotros">
      <div className="w ag">
        <div>
          <div className="eyebrow">Quiénes somos</div>
          <h2>
            Un equipo apasionado por el marketing y{" "}
            <span style={{ color: "var(--blue)" }}>los resultados.</span>
          </h2>
          <p>
            Somos PISO 11, una agencia de marketing digital de Tucumán que
            trabaja con empresas de todo el país. Combinamos estrategia,
            creatividad y datos para transformar negocios en marcas que venden.
          </p>
          <Link className="btn bb" href="/nosotros/">
            Conocé más sobre nosotros →
          </Link>
        </div>
        <div className="photos one">
          <img
            loading="lazy"
            decoding="async"
            className="a"
            src="/img/nosotros.jpg"
            alt="Equipo de PISO 11"
          />
        </div>
        <div className="pt">
          <span className="lb">Partners oficiales</span>
          <img
            loading="lazy"
            decoding="async"
            className="k"
            src="/logos/pt-kommo-k.png"
            alt="Kommo Partner"
            height={46}
          />
          <img
            loading="lazy"
            decoding="async"
            className="m"
            src="/logos/pt-meta-k.png"
            alt="Meta Business Partner"
            height={40}
          />
          <img
            loading="lazy"
            decoding="async"
            className="g"
            src="/logos/pt-google-k.png"
            alt="Google Partner"
            height={44}
          />
          <span className="ptx" aria-label="Oxso, sistema de ventas">
            <b>oxso</b>
            <i>Sistema de ventas</i>
          </span>
        </div>
      </div>
    </section>
  );
}
