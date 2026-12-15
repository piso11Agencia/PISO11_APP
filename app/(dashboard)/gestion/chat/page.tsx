"use client";

import { Suspense } from "react";
import { DashboardPageGuard } from "@/components/dashboard/DashboardPageGuard";
import { ChatSection } from "@/components/dashboard/sections/ChatSection";

export default function GestionChatPage() {
  return (
    <DashboardPageGuard moduleKey="chats">
      <Suspense fallback={<div className="note">Cargando chat…</div>}>
        <ChatSection />
      </Suspense>
    </DashboardPageGuard>
  );
}
