"use client";

import { collection, getDocs } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { logout, subscribeAuthState } from "@/lib/firebase/auth";
import { getFirebaseDb } from "@/lib/firebase/client";
import {
  fetchAssignedClients,
  loadUserAccessProfile,
  type DashboardAccessProfile,
} from "@/lib/firebase/firestore";
import type { ClientRecord } from "@/lib/schemas/domain";

async function loadHubClients(
  profile: DashboardAccessProfile
): Promise<ClientRecord[]> {
  if ((profile.role === "SUPERADMIN" ||
    profile.role === "COBRANZA" ||
    profile.role === "VENTA")) {
    const snap = await getDocs(collection(getFirebaseDb(), "clients"));
    const all = snap.docs.map(
      (docSnap) => ({ id: docSnap.id, ...docSnap.data() }) as ClientRecord
    );
    const activeOnly = all.filter(
      (c) => c.status !== "saliente" && c.status !== "pausado"
    );
    const list = activeOnly.length ? activeOnly : all;
    return list.sort((a, b) => a.name.localeCompare(b.name, "es"));
  }

  const assigned = await fetchAssignedClients(profile.assignedClientIds);
  return assigned.sort((a, b) => a.name.localeCompare(b.name, "es"));
}

export function useHubWorkspace() {
  const router = useRouter();
  const [profile, setProfile] = useState<DashboardAccessProfile | null>(null);
  const [clients, setClients] = useState<ClientRecord[]>([]);
  const [selectedClientId, setSelectedClientId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [brandModalOpen, setBrandModalOpen] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);

  useEffect(() => {
    let active = true;

    const unsub = subscribeAuthState((user) => {
      if (!active) return;
      if (!user) {
        setProfile(null);
        setClients([]);
        setLoading(false);
        return;
      }

      loadUserAccessProfile(user)
        .then(async (loadedProfile) => {
          if (!active) return;
          setProfile(loadedProfile);
          if (!loadedProfile.role || !loadedProfile.isActive) {
            setClients([]);
            return;
          }
          const loadedClients = await loadHubClients(loadedProfile);
          if (!active) return;
          setClients(loadedClients);
          setSelectedClientId((prev) =>
            prev && loadedClients.some((c) => c.id === prev)
              ? prev
              : loadedClients[0]?.id ?? ""
          );
          setError(null);
        })
        .catch((err) => {
          if (!active) return;
          setError(
            err instanceof Error
              ? err.message
              : "No se pudo cargar el workspace de marcas."
          );
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    });

    return () => {
      active = false;
      unsub();
    };
  }, []);

  const selectedClient =
    clients.find((c) => c.id === selectedClientId) ?? null;

  const handleSignOut = async () => {
    await logout();
    router.replace("/gestion/login");
  };

  return {
    profile,
    clients,
    selectedClientId,
    selectedClient,
    setSelectedClientId,
    loading,
    error,
    brandModalOpen,
    openBrandModal: () => setBrandModalOpen(true),
    closeBrandModal: () => setBrandModalOpen(false),
    passwordModalOpen,
    openPasswordModal: () => setPasswordModalOpen(true),
    closePasswordModal: () => setPasswordModalOpen(false),
    handleSignOut,
  };
}
