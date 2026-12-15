"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useDashboard } from "@/components/dashboard/DashboardProvider";

type AuthGuardMode = "require-auth" | "redirect-if-authenticated";

export function useDashboardAuthGuard(
  mode: AuthGuardMode,
  redirectTo: string
) {
  const router = useRouter();
  const { user, authLoading, data } = useDashboard();

  useEffect(() => {
    if (authLoading) return;
    if (mode === "require-auth" && !user) {
      router.replace(redirectTo);
    } else if (mode === "redirect-if-authenticated" && user) {
      router.replace(redirectTo);
    }
  }, [authLoading, mode, redirectTo, router, user]);

  const isBlocked =
    authLoading ||
    (mode === "require-auth" ? !user : Boolean(user));

  return {
    user,
    data,
    isBlocked,
    navigateTo: (path: string) => router.replace(path),
  };
}
