"use client";

import { DashboardPageGuard } from "@/components/dashboard/DashboardPageGuard";
import { CalendarioSection } from "@/components/dashboard/sections/CalendarioSection";

export default function GestionCalendarioPage() {
  return (
    <DashboardPageGuard moduleKey="calendario">
      <CalendarioSection />
    </DashboardPageGuard>
  );
}
