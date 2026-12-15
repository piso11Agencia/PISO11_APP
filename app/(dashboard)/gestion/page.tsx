"use client";

import { DashboardPageGuard } from "@/components/dashboard/DashboardPageGuard";
import { InicioSection } from "@/components/dashboard/sections/InicioSection";

export default function GestionHomePage() {
  return (
    <DashboardPageGuard moduleKey="dashboard">
      <InicioSection />
    </DashboardPageGuard>
  );
}
