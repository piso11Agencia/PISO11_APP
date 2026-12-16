"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useDashboard } from "@/components/dashboard/DashboardProvider";
import { USERS_ADMIN_COPY } from "@/constants/users-admin";
import { getFirebaseAuth } from "@/lib/firebase/client";
import {
  createAdminUserSchema,
  updateAdminUserSchema,
} from "@/lib/schemas/auth";
import type { UserProfileRecord, UserRole } from "@/types/auth";
import type {
  AdminUserApiError,
  AdminUserMutationResponse,
  AdminUsersListResponse,
} from "@/types/users-admin";

async function getIdTokenOrThrow(): Promise<string> {
  const user = getFirebaseAuth().currentUser;
  if (!user) {
    throw new Error(USERS_ADMIN_COPY.unauthenticated);
  }
  return user.getIdToken();
}

async function readApiError(
  response: Response,
  fallback: string
): Promise<string> {
  try {
    const body = (await response.json()) as AdminUserApiError;
    if (typeof body?.error === "string" && body.error.trim()) {
      return body.error;
    }
  } catch {
    // Ignorar respuestas no JSON
  }
  return fallback;
}

async function fetchAdminUsers(): Promise<UserProfileRecord[]> {
  const token = await getIdTokenOrThrow();
  const response = await fetch("/api/admin/users", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!response.ok) {
    throw new Error(await readApiError(response, USERS_ADMIN_COPY.loadError));
  }
  const payload = (await response.json()) as AdminUsersListResponse;
  return payload.users;
}

export function useAdminUsers() {
  const { data, user: currentUser, showToast, refreshPermissions } = useDashboard();
  const [users, setUsers] = useState<UserProfileRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [emailNotice, setEmailNotice] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserProfileRecord | null>(
    null
  );

  const sortedClients = useMemo(
    () =>
      data.clients
        .slice()
        .sort((a, b) => a.name.localeCompare(b.name, "es")),
    [data.clients]
  );

  useEffect(() => {
    let cancelled = false;
    fetchAdminUsers()
      .then((list) => {
        if (!cancelled) {
          setUsers(list);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : USERS_ADMIN_COPY.loadError
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await fetchAdminUsers();
      setUsers(list);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : USERS_ADMIN_COPY.loadError
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const openCreateModal = () => {
    setEditingUser(null);
    setModalError(null);
    setModalOpen(true);
  };

  const openEditModal = (user: UserProfileRecord) => {
    setEditingUser(user);
    setModalError(null);
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setEditingUser(null);
    setModalError(null);
  };

  const saveUser = async (values: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    isActive: boolean;
    assignedClientIds: string[];
  }) => {
    setModalError(null);
    const assigned = values.role === "SUPERADMIN" ? [] : values.assignedClientIds;

    if (!editingUser) {
      const parsed = createAdminUserSchema.safeParse({
        ...values,
        assignedClientIds: assigned,
      });
      if (!parsed.success) {
        setModalError(
          parsed.error.issues[0]?.message ?? USERS_ADMIN_COPY.saveError
        );
        return;
      }

      setSaving(true);
      try {
        const token = await getIdTokenOrThrow();
        const response = await fetch("/api/admin/users", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(parsed.data),
        });
        if (!response.ok) {
          throw new Error(
            await readApiError(response, USERS_ADMIN_COPY.saveError)
          );
        }
        const payload = (await response.json()) as AdminUserMutationResponse & {
          emailSent?: boolean;
          emailSkipped?: boolean;
          emailWarning?: string;
        };
        setUsers((prev) => [payload.user, ...prev]);
        setModalOpen(false);
        if (payload.emailSent) {
          setEmailNotice(null);
          showToast("Usuario creado y correo de bienvenida enviado.");
        } else if (payload.emailWarning) {
          setEmailNotice(
            `Usuario creado, pero no se pudo enviar el correo de bienvenida: ${payload.emailWarning}`
          );
          showToast(USERS_ADMIN_COPY.createSuccess);
        } else {
          setEmailNotice(null);
          showToast(USERS_ADMIN_COPY.createSuccess);
        }
      } catch (err) {
        setModalError(
          err instanceof Error ? err.message : USERS_ADMIN_COPY.saveError
        );
      } finally {
        setSaving(false);
      }
      return;
    }

    const updatePayload = {
      name: values.name,
      email: values.email,
      ...(values.password.trim() ? { password: values.password } : {}),
      role: values.role,
      isActive: values.isActive,
      assignedClientIds: assigned,
    };

    const parsed = updateAdminUserSchema.safeParse(updatePayload);
    if (!parsed.success) {
      setModalError(
        parsed.error.issues[0]?.message ?? USERS_ADMIN_COPY.saveError
      );
      return;
    }

    setSaving(true);
    try {
      const token = await getIdTokenOrThrow();
      const response = await fetch(
        `/api/admin/users/${encodeURIComponent(editingUser.uid)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(parsed.data),
        }
      );
      if (!response.ok) {
        throw new Error(
          await readApiError(response, USERS_ADMIN_COPY.saveError)
        );
      }
      const payload = (await response.json()) as AdminUserMutationResponse;
      setUsers((prev) =>
        prev.map((u) => (u.uid === payload.user.uid ? payload.user : u))
      );
      if (currentUser?.uid && payload.user.uid === currentUser.uid) {
        await refreshPermissions();
      }
      setModalOpen(false);
      setEditingUser(null);
      showToast(USERS_ADMIN_COPY.updateSuccess);
    } catch (err) {
      setModalError(
        err instanceof Error ? err.message : USERS_ADMIN_COPY.saveError
      );
    } finally {
      setSaving(false);
    }
  };

  const toggleUserActive = async (user: UserProfileRecord) => {
    try {
      const token = await getIdTokenOrThrow();
      const response = await fetch(
        `/api/admin/users/${encodeURIComponent(user.uid)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ isActive: !user.isActive }),
        }
      );
      if (!response.ok) {
        throw new Error(
          await readApiError(response, USERS_ADMIN_COPY.saveError)
        );
      }
      const payload = (await response.json()) as AdminUserMutationResponse;
      setUsers((prev) =>
        prev.map((u) => (u.uid === payload.user.uid ? payload.user : u))
      );
      showToast(USERS_ADMIN_COPY.updateSuccess);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : USERS_ADMIN_COPY.saveError
      );
    }
  };

  return {
    users,
    sortedClients,
    loading,
    saving,
    error,
    emailNotice,
    dismissEmailNotice: () => setEmailNotice(null),
    modalError,
    modalOpen,
    editingUser,
    reload,
    openCreateModal,
    openEditModal,
    closeModal,
    saveUser,
    toggleUserActive,
  };
}
