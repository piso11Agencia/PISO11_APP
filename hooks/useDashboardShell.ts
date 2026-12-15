"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useDashboard } from "@/components/dashboard/DashboardProvider";
import {
  formatFxHeaderText,
  formatFxHeaderTitle,
} from "@/components/dashboard/FxQuoteBadge";
import {
  DASHBOARD_TABS,
  ROLE_LABELS,
  ROUTES_WITHOUT_MONTH_NAV,
} from "@/constants/dashboard";
import { pendingCount, ymLabel } from "@/lib/dashboard/calculations";

export function useDashboardShell() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    user,
    data,
    role,
    isAdmin,
    isCollaborator,
    canView,
    fxQuote,
    ym,
    goToPreviousMonth,
    goToNextMonth,
    resetMonth,
    openFxForm,
    signOut,
  } = useDashboard();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const closeSidebar = useCallback(() => {
    setSidebarOpen(false);
  }, []);

  const toggleSidebar = useCallback(() => {
    setSidebarOpen((prev) => !prev);
  }, []);

  const toggleDesktopSidebar = useCallback(() => {
    setSidebarCollapsed((prev) => !prev);
  }, []);

  useEffect(() => {
    if (!sidebarOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSidebarOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [sidebarOpen]);

  const visibleTabs = useMemo(
    () => DASHBOARD_TABS.filter((tab) => canView(tab.moduleKey)),
    [canView]
  );

  const canViewCobranzas = canView("cobranzas");
  const pendingPaymentsCount = useMemo(() => {
    if (!canViewCobranzas || !ym) return 0;
    return pendingCount(
      {
        clients: data.clients,
        payments: data.payments,
        expenses: data.expenses,
        campaigns: data.campaigns,
        usdRate: data.settings.usdRate,
      },
      ym
    );
  }, [canViewCobranzas, data, ym]);

  const hideMonthNav =
    ROUTES_WITHOUT_MONTH_NAV.has(pathname) ||
    pathname.startsWith("/gestion/marcas/");

  const syncClass =
    data.syncStatus === "offline"
      ? "status off"
      : data.syncStatus === "syncing"
        ? "status sync"
        : "status";

  const roleLabel = role ? ROLE_LABELS[role] : "Verificando acceso…";

  const handleSignOut = async () => {
    setSidebarOpen(false);
    await signOut();
    router.replace("/gestion/login");
  };

  const showFxIndicator =
    isAdmin ||
    canView("cobranzas") ||
    canView("gastos") ||
    canView("costos") ||
    canView("campanas");

  return {
    pathname,
    user,
    data,
    isAdmin,
    isCollaborator,
    canEditFx: showFxIndicator,
    roleLabel,
    visibleTabs,
    pendingPaymentsCount,
    hideMonthNav,
    monthLabel: ym ? ymLabel(ym) : "Mes actual",
    fxLabel: formatFxHeaderText(data.settings.usdRate, fxQuote),
    fxTitle: formatFxHeaderTitle(fxQuote),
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
  };
}
