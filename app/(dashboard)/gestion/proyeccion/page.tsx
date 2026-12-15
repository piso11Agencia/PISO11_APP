"use client";

import { DashboardPageGuard } from "@/components/dashboard/DashboardPageGuard";
import { ProyeccionSection } from "@/components/dashboard/sections/ProyeccionSection";

export default function GestionProyeccionPage() {
  return (
    <DashboardPageGuard moduleKey="costos">
      <ProyeccionSection />
    </DashboardPageGuard>
  );
}
