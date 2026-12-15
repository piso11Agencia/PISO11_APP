"use client";

import { DashboardPageGuard } from "@/components/dashboard/DashboardPageGuard";
import { InformeSection } from "@/components/dashboard/sections/InformeSection";

export default function GestionInformePage() {
  return (
    <DashboardPageGuard moduleKey="costos">
      <InformeSection />
    </DashboardPageGuard>
  );
}
