import Link from "next/link";
import type { ReactNode } from "react";
import { WhatsAppIcon } from "@/components/landing/LandingIcons";
import {
  AUDIENCE_CARDS,
  SERVICES_GRID,
  buildWaTopicUrl,
} from "@/constants/landing";
import type { AudienceIconKey, ServiceIconKey } from "@/types/landing";

const SERVICE_ICONS: Record<ServiceIconKey, ReactNode> = {
  bars: <path d="M5 21V12M12 21V4M19 21v-7" />,
  camera: (
    <>
      <rect x="3" y="7" width="18" height="13" rx="3" />
      <circle cx="12" cy="13.5" r="3.5" />
      <path d="M8 7l1.5-3h5L16 7" />
    </>
  ),
  triangle: (
    <>
      <path d="M12 3l9.5 17H2.5z" />
      <path d="M12 10l3.5 6h-7z" />
    </>
  ),
  monitor: (
    <>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8 20h8M12 16v4" />
    </>
  ),
  pie: (
    <>
      <path d="M12 3v9h9" />
      <path d="M20.5 15A9 9 0 1 1 9 3.5" />
    </>
  ),
};

const AUDIENCE_ICONS: Record<AudienceIconKey, ReactNode> = {
  cart: (
    <>
      <circle cx="9" cy="20" r="1.5" />
      <circle cx="18" cy="20" r="1.5" />
      <path d="M2 3h3l2.5 12h11L21 7H6" />
    </>
  ),
  team: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20c0-3.5 3-6 6.5-6s6.5 2.5 6.5 6" />
      <circle cx="17.5" cy="9" r="2.5" />
      <path d="M17 14c2.8.2 4.5 2 4.5 5" />
    </>
  ),
  rocket: (
    <>
      <path d="M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2" />
      <path d="M14 4c4-1 6-1 6-1s0 2-1 6c-1.5 3.5-4.5 6.5-7 8l-4-4c1.5-2.5 4.5-5.5 6-9z" />
      <circle cx="15" cy="9" r="1.5" />
    </>
  ),
  person: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4.5 3.5-7 8-7s8 2.5 8 7" />
    </>
  ),
};

export function ServicesSection() {
  return (
    <section className="light" id="servicios" style={{ paddingTop: 0 }}>
      <div className="w">
        <div className="head">
          <div>
            <div className="eyebrow">Qué hacemos</div>
            <h2>
              Soluciones de marketing digital para{" "}
              <span style={{ color: "var(--blue)" }}>
                cada etapa de tu negocio
              </span>
            </h2>
          </div>
          <p>
            Un servicio integral, adaptado a tus objetivos. Desde la estrategia
            hasta la ejecución, nos encargamos de todo.
          </p>
        </div>

        <div className="g5">
          {SERVICES_GRID.map((service) => (
            <div key={service.id} className="sv">
              <div className="ic">
                <svg
                  viewBox="0 0 24 24"
                  width={26}
                  height={26}
                  fill="none"
                  stroke="#B8FF1F"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  {SERVICE_ICONS[service.icon]}
                </svg>
              </div>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
              <Link
                href={service.href}
                style={{
                  display: "inline-block",
                  color: "#B8FF1F",
                  fontWeight: 800,
                  margin: "0 0 10px",
                }}
              >
                Ver más →
              </Link>
              <a
                className="wb2"
                href={buildWaTopicUrl(service.whatsappTopic)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <WhatsAppIcon size={20} /> Consultar por WhatsApp
              </a>
            </div>
          ))}
        </div>

        <div className="who">
          <div>
            <div className="eyebrow">A quiénes ayudamos</div>
            <h3>Trabajamos con empresas y marcas que quieren más.</h3>
          </div>
          <div className="g4">
            {AUDIENCE_CARDS.map((card) => (
              <div key={card.id} className="wc">
                <div className="ic" style={{ width: 44, height: 44 }}>
                  <svg
                    viewBox="0 0 24 24"
                    width={24}
                    height={24}
                    fill="none"
                    stroke="#B8FF1F"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    {AUDIENCE_ICONS[card.icon]}
                  </svg>
                </div>
                <b>{card.title}</b>
                <p>{card.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
