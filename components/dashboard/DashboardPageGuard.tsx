"use client";

import type { ReactNode } from "react";
import { AdminOnlyNotice } from "@/components/dashboard/AdminOnlyNotice";
import { AuthGateNotice } from "@/components/dashboard/AuthGateNotice";
import { useDashboard } from "@/components/dashboard/DashboardProvider";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { DASHBOARD_TABS } from "@/constants/dashboard";
import { useDashboardAuthGuard } from "@/hooks/useDashboardAuthGuard";
import type { ModuleKey } from "@/types/rbac";

interface DashboardPageGuardProps {
  moduleKey?: ModuleKey;
  adminOnly?: boolean;
  children: ReactNode;
}

export function DashboardPageGuard({
  moduleKey,
  adminOnly = false,
  children,
}: DashboardPageGuardProps) {
  const { user, data, isBlocked } = useDashboardAuthGuard(
    "require-auth",
    "/gestion/login"
  );
  const { canView, permissionsLoading, permissions } = useDashboard();

  if (isBlocked || !user) {
    return <AuthGateNotice message="Cargando sesión…" />;
  }

  const isRolePending =
    (data.access === null && !data.error) ||
    (Boolean(moduleKey) &&
      data.access?.role !== "SUPERADMIN" &&
      (permissionsLoading || permissions === null));

  const isDenied = moduleKey
    ? data.access !== null && !isRolePending && !canView(moduleKey)
    : adminOnly && data.access !== null && data.access.role !== "SUPERADMIN";

  const firstAllowedHref =
    DASHBOARD_TABS.find((tab) => canView(tab.moduleKey))?.href ?? "/gestion";

  return (
    <DashboardShell>
      {isRolePending ? (
        <div className="note">Verificando permisos…</div>
      ) : isDenied ? (
        <AdminOnlyNotice fallbackHref={firstAllowedHref} />
      ) : (
        children
      )}
    </DashboardShell>
  );
}
