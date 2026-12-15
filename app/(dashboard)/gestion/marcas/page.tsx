"use client";

import { DashboardPageGuard } from "@/components/dashboard/DashboardPageGuard";
import { MarcasSection } from "@/components/dashboard/sections/MarcasSection";

export default function GestionMarcasPage() {
  return (
    <DashboardPageGuard moduleKey="marcas">
      <MarcasSection />
    </DashboardPageGuard>
  );
}
