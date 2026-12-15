"use client";

import { DashboardPageGuard } from "@/components/dashboard/DashboardPageGuard";
import { CobrosSection } from "@/components/dashboard/sections/CobrosSection";

export default function GestionCobrosPage() {
  return (
    <DashboardPageGuard moduleKey="cobranzas">
      <CobrosSection />
    </DashboardPageGuard>
  );
}
