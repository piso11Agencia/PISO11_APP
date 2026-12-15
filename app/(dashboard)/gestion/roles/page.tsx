"use client";

import { DashboardPageGuard } from "@/components/dashboard/DashboardPageGuard";
import { RolesPermisosSection } from "@/components/dashboard/sections/RolesPermisosSection";

export default function GestionRolesPage() {
  return (
    <DashboardPageGuard moduleKey="configuracion_roles">
      <RolesPermisosSection />
    </DashboardPageGuard>
  );
}
