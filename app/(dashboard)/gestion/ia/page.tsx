"use client";

import { AiProvidersSettingsPanel } from "@/components/ai/AiProvidersSettingsPanel";
import { DashboardPageGuard } from "@/components/dashboard/DashboardPageGuard";

export default function GestionIaPage() {
  return (
    <DashboardPageGuard moduleKey="ia">
      <AiProvidersSettingsPanel />
    </DashboardPageGuard>
  );
}
