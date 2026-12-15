"use client";

import { DashboardPageGuard } from "@/components/dashboard/DashboardPageGuard";
import { GastosSection } from "@/components/dashboard/sections/GastosSection";

export default function GestionGastosPage() {
  return (
    <DashboardPageGuard moduleKey="gastos">
      <GastosSection />
    </DashboardPageGuard>
  );
}
