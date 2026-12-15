import Link from "next/link";

export function HeroSection() {
  return (
    <section className="hero" id="inicio">
      <div className="hv" aria-hidden="true">
        <video
          className="hvv"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster="/img/hero-poster.jpg"
          disablePictureInPicture
        >
          <source src="/img/hero-loop.mp4" type="video/mp4" />
          <source src="/img/hero-loop.webm" type="video/webm" />
        </video>
        <div className="shade" />
      </div>
      <div className="w">
        <div className="in">
          <h1>
            Hacemos que tu <span className="lime">WhatsApp</span>{" "}
            <span className="blue">suene.</span>
          </h1>
          <p className="s">
            Publicidad en Meta y Google, datos bien conectados y un asistente
            que atiende 24 hs. Por cada $1 invertido, hemos visto volver entre
            $12 y $21 en ventas.
          </p>
          <div className="cta">
            <Link className="btn bl" href="/auditoria-gratis/">
              Solicitar auditoría gratis →
            </Link>
            <Link className="btn bg" href="/servicios/">
              Ver servicios →
            </Link>
          </div>
          <div className="micro">
            <span>
              <b>✓</b> +30 negocios · Partners de Meta, Google, Kommo y Oxso
            </span>
            <span>
              <b>✓</b> Te responde una persona
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
