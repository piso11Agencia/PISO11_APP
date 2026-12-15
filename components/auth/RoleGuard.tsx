"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { HUB_COPY } from "@/constants/hub";
import { logout, subscribeAuthState } from "@/lib/firebase/auth";
import { loadUserAccessProfile } from "@/lib/firebase/firestore";
import type { RoleGuardProps } from "@/types/hub";

type GuardStatus = "loading" | "authorized" | "suspended" | "redirecting";

export function RoleGuard({
  requiredRole,
  redirectToLogin = "/gestion/login",
  redirectToHub = "/hub",
  children,
}: RoleGuardProps) {
  const router = useRouter();
  const [status, setStatus] = useState<GuardStatus>("loading");

  useEffect(() => {
    let active = true;

    const unsub = subscribeAuthState((user) => {
      if (!active) return;

      if (!user) {
        setStatus("redirecting");
        router.replace(redirectToLogin);
        return;
      }

      loadUserAccessProfile(user)
        .then((profile) => {
          if (!active) return;

          if (!profile.role || !profile.isActive) {
            setStatus("suspended");
            void logout();
            return;
          }

          if (requiredRole === "SUPERADMIN" && profile.role !== "SUPERADMIN") {
            setStatus("redirecting");
            router.replace(redirectToHub);
            return;
          }

          setStatus("authorized");
        })
        .catch(() => {
          if (!active) return;
          setStatus("suspended");
          void logout();
        });
    });

    return () => {
      active = false;
      unsub();
    };
  }, [requiredRole, redirectToLogin, redirectToHub, router]);

  if (status === "authorized") {
    return <>{children}</>;
  }

  if (status === "suspended") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6 text-slate-900">
        <div className="w-full max-w-md rounded-2xl border border-rose-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-rose-800">
            {HUB_COPY.suspendedTitle}
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            {HUB_COPY.suspendedDescription}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6 text-slate-900">
      <p className="text-sm text-slate-500">{HUB_COPY.verifyingAccess}</p>
    </div>
  );
}
