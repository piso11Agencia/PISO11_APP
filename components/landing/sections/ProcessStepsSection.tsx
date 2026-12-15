import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowRightIcon,
  WhatsAppIcon,
} from "@/components/landing/LandingIcons";
import { PROCESS_STEPS, buildWaTopicUrl } from "@/constants/landing";
import type { ProcessIconKey } from "@/types/landing";

const PROCESS_ICONS: Record<ProcessIconKey, ReactNode> = {
  clipboard: (
    <>
      <rect x="5" y="4" width="14" height="17" rx="2" />
      <path d="M9 4V3h6v1M9 13l2 2 4-4" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l5 5" />
    </>
  ),
  map: (
    <>
      <path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" />
      <path d="M9 4v14M15 6v14" />
    </>
  ),
};

export function ProcessStepsSection() {
  return (
    <section className="steps" id="pasos">
      <video
        className="bgv"
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        poster="/img/hero-poster.jpg"
        aria-hidden="true"
        disablePictureInPicture
      >
        <source src="/img/hero-loop.mp4" type="video/mp4" />
        <source src="/img/hero-loop.webm" type="video/webm" />
      </video>
      <div className="sov" />
      <div className="w">
        <div className="shead">
          <div>
            <div className="eyebrow">Cómo trabajamos</div>
            <h2>
              Tres pasos
              <br />
              para empezar
            </h2>
          </div>
          <p>Del primer mensaje a tu propuesta, sin vueltas.</p>
        </div>

        <div className="tl">
          {PROCESS_STEPS.map((step) => (
            <div key={step.number} className="sc">
              <span className="no">{step.number}</span>
              <div className="ib">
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
                  {PROCESS_ICONS[step.icon]}
                </svg>
              </div>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
              <span className="tg">{step.tag}</span>
            </div>
          ))}
        </div>

        <div className="scta">
          <Link className="btn btk" href="/auditoria-gratis/">
            Pedí tu auditoría gratis <ArrowRightIcon size={20} />
          </Link>
          <a
            className="btn bko"
            href={buildWaTopicUrl("sus servicios")}
            target="_blank"
            rel="noopener noreferrer"
          >
            <WhatsAppIcon size={22} /> Escribinos por WhatsApp
          </a>
          <small>Te respondemos por WhatsApp · Sin compromiso</small>
        </div>
      </div>
    </section>
  );
}
