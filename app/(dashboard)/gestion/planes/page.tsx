"use client";

import { DashboardPageGuard } from "@/components/dashboard/DashboardPageGuard";
import { PlanesSection } from "@/components/dashboard/sections/PlanesSection";

export default function GestionPlanesPage() {
  return (
    <DashboardPageGuard moduleKey="planes">
      <PlanesSection />
    </DashboardPageGuard>
  );
}
