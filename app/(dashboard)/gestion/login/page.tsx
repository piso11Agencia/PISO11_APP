"use client";

import { AuthGateNotice } from "@/components/dashboard/AuthGateNotice";
import { LoginForm } from "@/components/dashboard/LoginForm";
import { useDashboardAuthGuard } from "@/hooks/useDashboardAuthGuard";
import { loginWithEmail, resetPassword } from "@/lib/firebase/auth";

export default function GestionLoginPage() {
  const { isBlocked, navigateTo } = useDashboardAuthGuard(
    "redirect-if-authenticated",
    "/gestion"
  );

  if (isBlocked) {
    return <AuthGateNotice message="Verificando sesión…" />;
  }

  return (
    <LoginForm
      authHandler={{
        signIn: loginWithEmail,
        resetPassword,
      }}
      onSuccess={() => navigateTo("/gestion")}
    />
  );
}
