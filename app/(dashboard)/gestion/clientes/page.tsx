"use client";

import { DashboardPageGuard } from "@/components/dashboard/DashboardPageGuard";
import { ClientesSection } from "@/components/dashboard/sections/ClientesSection";

export default function GestionClientesPage() {
  return (
    <DashboardPageGuard moduleKey="clientes">
      <ClientesSection />
    </DashboardPageGuard>
  );
}
