"use client";

import { DashboardPageGuard } from "@/components/dashboard/DashboardPageGuard";
import { UsuariosSection } from "@/components/dashboard/sections/UsuariosSection";

export default function GestionUsuariosPage() {
  return (
    <DashboardPageGuard moduleKey="usuarios">
      <UsuariosSection />
    </DashboardPageGuard>
  );
}
