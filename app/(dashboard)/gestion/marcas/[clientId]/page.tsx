"use client";

import { DashboardPageGuard } from "@/components/dashboard/DashboardPageGuard";
import { BrandWorkspaceSection } from "@/components/dashboard/sections/BrandWorkspaceSection";

export default function GestionMarcaDetailPage() {
  return (
    <DashboardPageGuard moduleKey="marcas">
      <BrandWorkspaceSection />
    </DashboardPageGuard>
  );
}
