"use client";

import { DashboardPageGuard } from "@/components/dashboard/DashboardPageGuard";
import { CampanasSection } from "@/components/dashboard/sections/CampanasSection";

export default function GestionCampanasPage() {
  return (
    <DashboardPageGuard moduleKey="campanas">
      <CampanasSection />
    </DashboardPageGuard>
  );
}
