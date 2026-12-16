"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { getFirebaseAuth } from "@/lib/firebase/client";
import type {
  ServicePlanInput,
  ServicePlanRecord,
  ServicePlanUpdateInput,
} from "@/types/service-plans";

interface UseServicePlansOptions {
  activeOnly?: boolean;
}

interface ServicePlansListResponse {
  ok?: boolean;
  plans?: ServicePlanRecord[];
  error?: string;
}

interface ServicePlanMutationResponse {
  ok?: boolean;
  plan?: ServicePlanRecord;
  error?: string;
}

async function getAuthHeaders(): Promise<Record<string, string>> {
  const user = getFirebaseAuth().currentUser;
  if (!user) {
    throw new Error("Sesión no disponible.");
  }
  const token = await user.getIdToken();
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

function sortServicePlans(items: ServicePlanRecord[]): ServicePlanRecord[] {
  return [...items].sort((a, b) => {
    if (a.active !== b.active) return a.active ? -1 : 1;
    return a.name.localeCompare(b.name, "es");
  });
}

async function fetchServicePlans(
  activeOnly: boolean
): Promise<ServicePlanRecord[]> {
  const headers = await getAuthHeaders();
  const query = activeOnly ? "?activeOnly=true" : "";
  const response = await fetch(`/api/service-plans${query}`, { headers });
  const data = (await response
    .json()
    .catch(() => null)) as ServicePlansListResponse | null;

  if (!response.ok || !data?.ok) {
    throw new Error(
      data?.error ?? "No se pudo cargar el catálogo de planes."
    );
  }

  return sortServicePlans(data.plans ?? []);
}

export function useServicePlans(options?: UseServicePlansOptions) {
  const activeOnly = options?.activeOnly ?? false;
  const [plans, setPlans] = useState<ServicePlanRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const items = await fetchServicePlans(activeOnly);
      setPlans(items);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo cargar el catálogo de planes."
      );
    } finally {
      setLoading(false);
    }
  }, [activeOnly]);

  useEffect(() => {
    let cancelled = false;
    fetchServicePlans(activeOnly)
      .then((items) => {
        if (cancelled) return;
        setPlans(items);
        setError(null);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(
          err instanceof Error
            ? err.message
            : "No se pudo cargar el catálogo de planes."
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeOnly]);

  const activePlans = useMemo(
    () => plans.filter((plan) => plan.active),
    [plans]
  );

  const createPlan = useCallback(
    async (input: ServicePlanInput): Promise<ServicePlanRecord> => {
      const headers = await getAuthHeaders();
      const response = await fetch("/api/service-plans", {
        method: "POST",
        headers,
        body: JSON.stringify(input),
      });
      const data = (await response
        .json()
        .catch(() => null)) as ServicePlanMutationResponse | null;

      if (!response.ok || !data?.ok || !data.plan) {
        throw new Error(data?.error ?? "No se pudo crear el plan.");
      }

      const created = data.plan;
      setPlans((prev) => sortServicePlans([...prev, created]));
      return created;
    },
    []
  );

  const updatePlan = useCallback(
    async (
      planId: string,
      input: ServicePlanUpdateInput
    ): Promise<ServicePlanRecord> => {
      const headers = await getAuthHeaders();
      const response = await fetch(
        `/api/service-plans/${encodeURIComponent(planId)}`,
        {
          method: "PATCH",
          headers,
          body: JSON.stringify(input),
        }
      );
      const data = (await response
        .json()
        .catch(() => null)) as ServicePlanMutationResponse | null;

      if (!response.ok || !data?.ok || !data.plan) {
        throw new Error(data?.error ?? "No se pudo actualizar el plan.");
      }

      const updated = data.plan;
      setPlans((prev) =>
        sortServicePlans(
          prev.map((item) => (item.id === updated.id ? updated : item))
        )
      );
      return updated;
    },
    []
  );

  const togglePlanActive = useCallback(
    async (plan: ServicePlanRecord): Promise<ServicePlanRecord> => {
      return updatePlan(plan.id, { active: !plan.active });
    },
    [updatePlan]
  );

  const deletePlan = useCallback(async (planId: string): Promise<void> => {
    const headers = await getAuthHeaders();
    const response = await fetch(
      `/api/service-plans/${encodeURIComponent(planId)}`,
      {
        method: "DELETE",
        headers,
      }
    );
    const data = (await response.json().catch(() => null)) as {
      ok?: boolean;
      error?: string;
    } | null;

    if (!response.ok || !data?.ok) {
      throw new Error(data?.error ?? "No se pudo eliminar el plan.");
    }

    setPlans((prev) => prev.filter((item) => item.id !== planId));
  }, []);

  return {
    plans,
    activePlans,
    loading,
    error,
    reload,
    createPlan,
    updatePlan,
    togglePlanActive,
    deletePlan,
  };
}
