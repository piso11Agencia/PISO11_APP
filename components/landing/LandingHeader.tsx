"use client";

import Link from "next/link";
import { WhatsAppIcon } from "@/components/landing/LandingIcons";
import { LANDING_NAV_LINKS, WA_BASE_URL } from "@/constants/landing";
import { useMobileMenu } from "@/hooks/useMobileMenu";

export function LandingHeader() {
  const { menuOpen, closeMenu, toggleMenu } = useMobileMenu();

  return (
    <header className={menuOpen ? "open" : undefined}>
      <div className="w nav">
        <Link href="/" aria-label="PISO 11 - Inicio" onClick={closeMenu}>
          <img className="logoimg" src="/logos/p11-white-t.png" alt="PISO 11" />
        </Link>
        <nav className="menu" aria-label="Principal">
          {LANDING_NAV_LINKS.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
        <Link
          className="btn bl"
          style={{ minHeight: 46, padding: "0 22px", fontSize: ".92rem" }}
          href="/auditoria-gratis/"
        >
          Solicitar auditoría gratis →
        </Link>
        <button
          type="button"
          className="burger"
          aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={menuOpen}
          onClick={toggleMenu}
        >
          <i />
          <i />
          <i />
        </button>
      </div>
      <div className="mm">
        {LANDING_NAV_LINKS.map((item) => (
          <Link
            key={item.href}
            className="l"
            href={item.href}
            onClick={closeMenu}
          >
            {item.label}
          </Link>
        ))}
        <Link className="btn bl" href="/auditoria-gratis/" onClick={closeMenu}>
          Auditoría gratis →
        </Link>
        <a
          className="btn wab"
          href={WA_BASE_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={closeMenu}
        >
          <WhatsAppIcon size={22} /> Escribinos por WhatsApp
        </a>
      </div>
    </header>
  );
}
