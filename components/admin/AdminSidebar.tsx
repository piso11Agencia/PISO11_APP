"use client";

import Link from "next/link";
import { ADMIN_COPY, ADMIN_NAV_ITEMS } from "@/constants/admin";
import type { AdminNavKey, AdminSidebarProps } from "@/types/admin";

function AdminNavIcon({ navKey }: { navKey: AdminNavKey }) {
  const common = {
    width: 17,
    height: 17,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.9,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  switch (navKey) {
    case "hub":
      return (
        <svg {...common}>
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      );
    case "clientes":
      return (
        <svg {...common}>
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    case "cobros":
      return (
        <svg {...common}>
          <rect x="2" y="5" width="20" height="14" rx="2" />
          <line x1="2" y1="10" x2="22" y2="10" />
        </svg>
      );
    case "gastos":
      return (
        <svg {...common}>
          <path d="M12 2v20" />
          <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
        </svg>
      );
    case "campanas":
      return (
        <svg {...common}>
          <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
          <polyline points="16 7 22 7 22 13" />
        </svg>
      );
    case "colaboradores":
      return (
        <svg {...common}>
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <polyline points="16 11 18 13 22 9" />
        </svg>
      );
    case "configuracion":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
      );
  }
}

export function AdminSidebar({
  open,
  onClose,
  pathname,
  userEmail,
  onSignOut,
}: AdminSidebarProps) {
  return (
    <>
      <div
        className={`sidebar-backdrop${open ? " open" : ""}`}
        aria-hidden="true"
        onClick={onClose}
      />
      <aside
        className={`sidebar${open ? " open" : ""}`}
        aria-label="Navegación de administración"
      >
        <div className="sidebar-head">
          <div className="sidebar-brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logos/p11-white-t.png" alt="Piso 11" />
            <span>{ADMIN_COPY.brandSubtitle}</span>
          </div>
          <button
            type="button"
            className="sidebar-close"
            aria-label="Cerrar menú"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Secciones Admin">
          {ADMIN_NAV_ITEMS.map((item) => {
            const isCurrent =
              item.href !== "/hub" && pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className="sidebar-link"
                aria-current={isCurrent ? "page" : undefined}
                onClick={onClose}
              >
                <span className="sidebar-link-main">
                  <AdminNavIcon navKey={item.key} />
                  <span>{item.label}</span>
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-foot">
          <div className="sidebar-user">
            <strong title={userEmail ?? undefined}>
              {userEmail ?? "Sesión Admin"}
            </strong>
            <span>Administrador</span>
          </div>
          <button type="button" className="btn sm" onClick={onSignOut}>
            Salir
          </button>
        </div>
      </aside>
    </>
  );
}
