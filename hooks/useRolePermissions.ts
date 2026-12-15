"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useDashboard } from "@/components/dashboard/DashboardProvider";
import { ROLES_ADMIN_COPY } from "@/constants/roles-admin";
import { USER_ROLES, type UserRole } from "@/types/auth";
import {
  MODULE_KEYS,
  type ModuleDefinition,
  type ModuleKey,
  type RolePermissionRecord,
} from "@/types/rbac";
import type {
  RolePermissionMatrix,
  RolePermissionsListResponse,
  RolePermissionsSaveResponse,
  RolePermissionUpdateItem,
} from "@/types/roles-admin";

function createEmptyMatrix(): RolePermissionMatrix {
  const matrix = {} as RolePermissionMatrix;
  for (const role of USER_ROLES) {
    matrix[role] = {} as Record<ModuleKey, { canView: boolean; canEdit: boolean }>;
    for (const moduleKey of MODULE_KEYS) {
      matrix[role][moduleKey] =
        role === "SUPERADMIN"
          ? { canView: true, canEdit: true }
          : { canView: false, canEdit: false };
    }
  }
  return matrix;
}

function buildMatrixFromRecords(
  records: RolePermissionRecord[]
): RolePermissionMatrix {
  const matrix = createEmptyMatrix();
  for (const record of records) {
    if (record.role === "SUPERADMIN") {
      matrix[record.role][record.moduleKey] = { canView: true, canEdit: true };
    } else if (matrix[record.role]?.[record.moduleKey]) {
      const canEdit = Boolean(record.canEdit);
      const canView = canEdit ? true : Boolean(record.canView);
      matrix[record.role][record.moduleKey] = { canView, canEdit };
    }
  }
  return matrix;
}

function cloneMatrix(matrix: RolePermissionMatrix): RolePermissionMatrix {
  const copy = createEmptyMatrix();
  for (const role of USER_ROLES) {
    for (const moduleKey of MODULE_KEYS) {
      copy[role][moduleKey] = { ...matrix[role][moduleKey] };
    }
  }
  return copy;
}

export function useRolePermissions() {
  const { user, showToast, refreshPermissions } = useDashboard();
  const [matrix, setMatrix] = useState<RolePermissionMatrix>(() =>
    createEmptyMatrix()
  );
  const [initialMatrix, setInitialMatrix] = useState<RolePermissionMatrix>(() =>
    createEmptyMatrix()
  );
  const [modules, setModules] = useState<ModuleDefinition[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadPermissions = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const idToken = await user.getIdToken();
      const response = await fetch("/api/admin/role-permissions", {
        headers: {
          Authorization: `Bearer ${idToken}`,
        },
        cache: "no-store",
      });
      const json = (await response.json()) as RolePermissionsListResponse;
      if (!response.ok || !json.ok || !json.permissions) {
        throw new Error(json.error ?? ROLES_ADMIN_COPY.loadError);
      }
      const nextMatrix = buildMatrixFromRecords(json.permissions);
      setMatrix(nextMatrix);
      setInitialMatrix(cloneMatrix(nextMatrix));
      if (json.modules) {
        setModules(json.modules);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : ROLES_ADMIN_COPY.loadError
      );
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;
    let active = true;

    const run = async () => {
      try {
        const idToken = await user.getIdToken();
        const response = await fetch("/api/admin/role-permissions", {
          headers: {
            Authorization: `Bearer ${idToken}`,
          },
          cache: "no-store",
        });
        const json = (await response.json()) as RolePermissionsListResponse;
        if (!active) return;
        if (!response.ok || !json.ok || !json.permissions) {
          throw new Error(json.error ?? ROLES_ADMIN_COPY.loadError);
        }
        const nextMatrix = buildMatrixFromRecords(json.permissions);
        setMatrix(nextMatrix);
        setInitialMatrix(cloneMatrix(nextMatrix));
        if (json.modules) {
          setModules(json.modules);
        }
        setError(null);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : ROLES_ADMIN_COPY.loadError
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void run();
    return () => {
      active = false;
    };
  }, [user]);

  const togglePermission = useCallback(
    (role: UserRole, moduleKey: ModuleKey, field: "canView" | "canEdit") => {
      if (role === "SUPERADMIN") return;
      setMatrix((prev) => {
        const current = prev[role][moduleKey];
        let nextCanView = current.canView;
        let nextCanEdit = current.canEdit;

        if (field === "canEdit") {
          nextCanEdit = !current.canEdit;
          if (nextCanEdit) {
            nextCanView = true;
          }
        } else {
          nextCanView = !current.canView;
          if (!nextCanView) {
            nextCanEdit = false;
          }
        }

        return {
          ...prev,
          [role]: {
            ...prev[role],
            [moduleKey]: {
              canView: nextCanView,
              canEdit: nextCanEdit,
            },
          },
        };
      });
    },
    []
  );

  const changedUpdates = useMemo<RolePermissionUpdateItem[]>(() => {
    const updates: RolePermissionUpdateItem[] = [];
    for (const role of USER_ROLES) {
      if (role === "SUPERADMIN") continue;
      for (const moduleKey of MODULE_KEYS) {
        const curr = matrix[role][moduleKey];
        const init = initialMatrix[role][moduleKey];
        if (curr.canView !== init.canView || curr.canEdit !== init.canEdit) {
          updates.push({
            role,
            moduleKey,
            canView: curr.canView,
            canEdit: curr.canEdit,
          });
        }
      }
    }
    return updates;
  }, [matrix, initialMatrix]);

  const hasChanges = changedUpdates.length > 0;

  const resetChanges = useCallback(() => {
    setMatrix(cloneMatrix(initialMatrix));
  }, [initialMatrix]);

  const savePermissions = useCallback(async () => {
    if (!user || !hasChanges) return;
    setSaving(true);
    setError(null);
    try {
      const idToken = await user.getIdToken();
      const response = await fetch("/api/admin/role-permissions", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ updates: changedUpdates }),
      });
      const json = (await response.json()) as RolePermissionsSaveResponse;
      if (!response.ok || !json.ok) {
        throw new Error(json.error ?? ROLES_ADMIN_COPY.saveError);
      }
      if (json.permissions) {
        const nextMatrix = buildMatrixFromRecords(json.permissions);
        setMatrix(nextMatrix);
        setInitialMatrix(cloneMatrix(nextMatrix));
      } else {
        setInitialMatrix(cloneMatrix(matrix));
      }
      await refreshPermissions();
      showToast(ROLES_ADMIN_COPY.saveSuccess);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : ROLES_ADMIN_COPY.saveError;
      setError(message);
      showToast(message);
    } finally {
      setSaving(false);
    }
  }, [user, hasChanges, changedUpdates, matrix, refreshPermissions, showToast]);

  return {
    matrix,
    modules,
    loading,
    saving,
    error,
    hasChanges,
    reload: loadPermissions,
    togglePermission,
    resetChanges,
    savePermissions,
  };
}
