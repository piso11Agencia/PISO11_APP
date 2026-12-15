"use client";

import { DashboardModals } from "@/components/dashboard/DashboardModals";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { useBackupActions } from "@/hooks/useBackupActions";
import { useDashboardShell } from "@/hooks/useDashboardShell";
import { SYNC_STATUS_LABELS } from "@/lib/firebase/firestore";
import type { DashboardShellProps } from "@/types/dashboard";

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

function PanelLeftIcon() {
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
      <rect width="18" height="18" x="3" y="3" rx="2" />
      <path d="M9 3v18" />
    </svg>
  );
}

export function DashboardShell({ children }: DashboardShellProps) {
  const {
    pathname,
    user,
    data,
    isAdmin,
    canEditFx,
    roleLabel,
    visibleTabs,
    pendingPaymentsCount,
    hideMonthNav,
    monthLabel,
    fxLabel,
    fxTitle,
    syncClass,
    sidebarOpen,
    sidebarCollapsed,
    toggleSidebar,
    toggleDesktopSidebar,
    closeSidebar,
    goToPreviousMonth,
    goToNextMonth,
    resetMonth,
    openFxForm,
    handleSignOut,
  } = useDashboardShell();

  const {
    fileInputRef,
    handleExportBackup,
    handleTriggerImport,
    handleFileChange,
  } = useBackupActions();

  return (
    <div
      className={
        sidebarCollapsed ? "dash-layout sidebar-collapsed" : "dash-layout"
      }
    >
      <DashboardSidebar
        open={sidebarOpen}
        onClose={closeSidebar}
        pathname={pathname}
        visibleTabs={visibleTabs}
        pendingPaymentsCount={pendingPaymentsCount}
        userEmail={user?.email ?? null}
        roleLabel={roleLabel}
        onSignOut={handleSignOut}
      />

      <div className="dash-main">
        <header className="top">
          <button
            type="button"
            className="menu-btn"
            aria-label="Abrir menú de secciones"
            aria-expanded={sidebarOpen}
            onClick={toggleSidebar}
          >
            <MenuIcon />
          </button>
          <button
            type="button"
            className="desktop-menu-btn"
            aria-label={
              sidebarCollapsed
                ? "Expandir menú principal"
                : "Colapsar menú principal"
            }
            aria-expanded={!sidebarCollapsed}
            title={
              sidebarCollapsed
                ? "Expandir menú principal"
                : "Colapsar menú principal"
            }
            onClick={toggleDesktopSidebar}
          >
            <PanelLeftIcon />
          </button>

          <div className={`monthnav${hideMonthNav ? " hidden-nav" : ""}`}>
            <button
              type="button"
              className="iconbtn"
              aria-label="Mes anterior"
              onClick={goToPreviousMonth}
            >
              ‹
            </button>
            <b suppressHydrationWarning>{monthLabel}</b>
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

          {canEditFx && (
            <button
              type="button"
              className="fx"
              title={fxTitle}
              onClick={openFxForm}
            >
              {fxLabel}
            </button>
          )}
        </header>

        <main>{children}</main>

        {isAdmin && (
          <footer className="foot">
            <button
              type="button"
              className="btn sm"
              onClick={handleExportBackup}
            >
              Descargar respaldo (JSON)
            </button>
            <button
              type="button"
              className="btn sm"
              onClick={handleTriggerImport}
            >
              Importar respaldo
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              hidden
              onChange={handleFileChange}
            />
          </footer>
        )}
      </div>

      <DashboardModals />
    </div>
  );
}
