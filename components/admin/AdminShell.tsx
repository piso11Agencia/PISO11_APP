"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { DashboardModals } from "@/components/dashboard/DashboardModals";
import { useDashboard } from "@/components/dashboard/DashboardProvider";
import {
  formatFxHeaderText,
  formatFxHeaderTitle,
} from "@/components/dashboard/FxQuoteBadge";
import { ADMIN_ROUTES_WITH_MONTH_NAV } from "@/constants/admin";
import { ymLabel } from "@/lib/dashboard/calculations";
import { SYNC_STATUS_LABELS } from "@/lib/firebase/firestore";
import type { AdminShellProps } from "@/types/admin";

function MenuIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  );
}

export function AdminShell({ children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    user,
    data,
    fxQuote,
    ym,
    goToPreviousMonth,
    goToNextMonth,
    resetMonth,
    openFxForm,
    signOut,
  } = useDashboard();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const showMonthNav = ADMIN_ROUTES_WITH_MONTH_NAV.has(pathname);
  const syncClass =
    data.syncStatus === "offline"
      ? "status off"
      : data.syncStatus === "syncing"
        ? "status sync"
        : "status";

  const handleSignOut = async () => {
    setSidebarOpen(false);
    await signOut();
    router.replace("/gestion/login");
  };

  return (
    <div className="dash-layout">
      <AdminSidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        pathname={pathname}
        userEmail={user?.email ?? null}
        onSignOut={handleSignOut}
      />

      <div className="dash-main">
        <header className="top">
          <button
            type="button"
            className="menu-btn"
            aria-label="Abrir menú"
            aria-expanded={sidebarOpen}
            onClick={() => setSidebarOpen((prev) => !prev)}
          >
            <MenuIcon />
          </button>

          <div className={`monthnav${showMonthNav ? "" : " hidden-nav"}`}>
            <button
              type="button"
              className="iconbtn"
              aria-label="Mes anterior"
              onClick={goToPreviousMonth}
            >
              ‹
            </button>
            <b suppressHydrationWarning>{ym ? ymLabel(ym) : "Mes actual"}</b>
            <button
              type="button"
              className="iconbtn"
              aria-label="Mes siguiente"
              onClick={goToNextMonth}
            >
              ›
            </button>
            <button type="button" className="btn sm ghost" onClick={resetMonth}>
              Hoy
            </button>
          </div>

          <span className={syncClass} role="status" style={{ marginLeft: "auto" }}>
            {SYNC_STATUS_LABELS[data.syncStatus]}
          </span>

          <button
            type="button"
            className="fx"
            title={formatFxHeaderTitle(fxQuote)}
            onClick={openFxForm}
          >
            {formatFxHeaderText(data.settings.usdRate, fxQuote)}
          </button>
        </header>

        <main>{children}</main>
      </div>

      <DashboardModals />
    </div>
  );
}
