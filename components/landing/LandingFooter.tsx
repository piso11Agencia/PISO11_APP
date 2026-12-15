"use client";

import Link from "next/link";
import {
  InstagramIcon,
  LinkedInIcon,
  WhatsAppIcon,
} from "@/components/landing/LandingIcons";
import { LANDING_NAV_LINKS, WA_BASE_URL } from "@/constants/landing";
import { useCookieBanner } from "@/hooks/useCookieBanner";

export function LandingFooter() {
  const { showCookie, acceptCookies } = useCookieBanner();

  return (
    <>
      <footer>
        <div className="w">
          <div className="fo">
            <div>
              <img
                className="logoimg"
                src="/logos/p11-white-t.png"
                alt="PISO 11"
              />
              <div
                style={{
                  color: "var(--mut)",
                  fontSize: ".92rem",
                  marginTop: 8,
                  maxWidth: "30ch",
                }}
              >
                Agencia de marketing digital en Tucumán, para todo el país.
              </div>
            </div>
            <nav aria-label="Pie de página">
              {LANDING_NAV_LINKS.map((item) => (
                <Link key={item.href} href={item.href}>
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="soc">
              <a
                href="https://www.instagram.com/piso11.agenciademarketing/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram de PISO 11"
              >
                <i>
                  <InstagramIcon size={20} stroke="#B8FF1F" />
                </i>
              </a>
              <a
                href="https://ar.linkedin.com/company/piso11agenciademarketing"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn de PISO 11"
              >
                <i>
                  <LinkedInIcon size={20} stroke="#B8FF1F" />
                </i>
              </a>
              <a
                href={WA_BASE_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp de PISO 11"
              >
                <i>
                  <WhatsAppIcon size={20} fill="#B8FF1F" />
                </i>
              </a>
            </div>
          </div>
          <div className="pf">
            <span className="lb">Partners oficiales</span>
            <img
              loading="lazy"
              decoding="async"
              className="k"
              src="/logos/pt-kommo-w.png"
              alt="Kommo Partner"
              height={46}
            />
            <img
              loading="lazy"
              decoding="async"
              className="m"
              src="/logos/pt-meta-w.png"
              alt="Meta Business Partner"
              height={40}
            />
            <img
              loading="lazy"
              decoding="async"
              className="g"
              src="/logos/pt-google-w.png"
              alt="Google Partner"
              height={44}
            />
            <span className="ptx" aria-label="Oxso, sistema de ventas">
              <b>oxso</b>
              <i>Sistema de ventas</i>
            </span>
          </div>
          <div className="lg">
            <span>Tucumán, Argentina</span>
            <Link href="/privacidad/">Política de privacidad</Link>
            <span>© 2026 PISO 11. Todos los derechos reservados.</span>
          </div>
        </div>
      </footer>

      <a
        className="fab"
        href={WA_BASE_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Escribinos por WhatsApp"
      >
        <WhatsAppIcon size={32} fill="#fff" />
      </a>

      <div className="mbar">
        <Link className="btn bl" href="/auditoria-gratis/">
          Auditoría gratis
        </Link>
        <a
          className="btn wab"
          href={WA_BASE_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          <WhatsAppIcon size={20} /> WhatsApp
        </a>
      </div>

      {showCookie && (
        <div className="cookie" role="dialog" aria-label="Aviso de cookies">
          <span>
            Usamos cookies y herramientas de medición (Google, Meta) para mejorar
            la web y medir campañas. <Link href="/privacidad/">Más info</Link>
          </span>
          <button type="button" onClick={acceptCookies}>
            Entendido
          </button>
        </div>
      )}
    </>
  );
}
