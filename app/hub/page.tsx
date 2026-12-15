"use client";

import { RoleGuard } from "@/components/auth/RoleGuard";
import { HubWorkspaceView } from "@/components/hub/HubWorkspaceView";

export default function HubPage() {
  return (
    <RoleGuard>
      <HubWorkspaceView />
    </RoleGuard>
  );
}
