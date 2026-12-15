"use client";

import { useCallback, useEffect, useState } from "react";
import { AI_SETTINGS_COPY, AI_USAGE_COPY } from "@/constants/ai";
import { getFirebaseAuth } from "@/lib/firebase/client";
import type { AiApiError, AiUsageResponse } from "@/types/ai";

export type UsageDatePreset = "all" | "current_month" | "last_30" | "prev_month";

export interface AiUsageFilterState {
  from: string;
  to: string;
  providerId: string;
  userId: string;
}

function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getPresetDateRange(preset: UsageDatePreset): {
  from: string;
  to: string;
} {
  const now = new Date();
  if (preset === "all") {
    return { from: "", to: "" };
  }
  if (preset === "current_month") {
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
    return { from: toIsoDate(firstDay), to: toIsoDate(now) };
  }
  if (preset === "last_30") {
    const start = new Date(now);
    start.setDate(start.getDate() - 29);
    return { from: toIsoDate(start), to: toIsoDate(now) };
  }
  const prevStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevEnd = new Date(now.getFullYear(), now.getMonth(), 0);
  return { from: toIsoDate(prevStart), to: toIsoDate(prevEnd) };
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? "");
  if (/[",\n\r]/.test(str)) {
    return `"${str.replaceAll('"', '""')}"`;
  }
  return str;
}

async function fetchAiUsageData(
  filters: AiUsageFilterState
): Promise<AiUsageResponse> {
  const user = getFirebaseAuth().currentUser;
  if (!user) {
    throw new Error(AI_SETTINGS_COPY.unauthenticated);
  }
  const token = await user.getIdToken();

  const params = new URLSearchParams();
  if (filters.from) params.set("from", filters.from);
  if (filters.to) params.set("to", filters.to);
  if (filters.providerId) params.set("providerId", filters.providerId);
  if (filters.userId) params.set("userId", filters.userId);

  const query = params.toString();
  const response = await fetch(
    `/api/admin/ai-usage${query ? `?${query}` : ""}`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );

  if (!response.ok) {
    let msg: string = AI_USAGE_COPY.loadError;
    try {
      const body = (await response.json()) as AiApiError;
      if (body?.error) msg = body.error;
    } catch {
      // Ignore non-JSON error
    }
    throw new Error(msg);
  }

  return (await response.json()) as AiUsageResponse;
}

export function useAiUsage() {
  const [filters, setFilters] = useState<AiUsageFilterState>({
    from: "",
    to: "",
    providerId: "",
    userId: "",
  });
  const [activePreset, setActivePreset] = useState<UsageDatePreset | null>(
    "all"
  );
  const [data, setData] = useState<AiUsageResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const payload = await fetchAiUsageData(filters);
      setData(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : AI_USAGE_COPY.loadError);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    let cancelled = false;
    fetchAiUsageData(filters)
      .then((payload) => {
        if (!cancelled) {
          setData(payload);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : AI_USAGE_COPY.loadError
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [filters]);

  const applyPreset = (preset: UsageDatePreset) => {
    const range = getPresetDateRange(preset);
    setActivePreset(preset);
    setFilters((prev) => ({ ...prev, from: range.from, to: range.to }));
  };

  const updateFilter = <K extends keyof AiUsageFilterState>(
    key: K,
    value: AiUsageFilterState[K]
  ) => {
    if (key === "from" || key === "to") {
      setActivePreset(null);
    }
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const exportCsv = () => {
    if (!data?.byUser.length) return;
    const headers = [
      "Usuario",
      "Email",
      "Rol",
      "Consultas",
      "Tokens Entrada",
      "Tokens Salida",
      "Total Tokens",
      "Ultimo Uso",
    ];
    const rows = data.byUser.map((row) => [
      escapeCsvCell(row.userName),
      escapeCsvCell(row.userEmail),
      escapeCsvCell(row.userRole),
      escapeCsvCell(row.requests),
      escapeCsvCell(row.promptTokens),
      escapeCsvCell(row.completionTokens),
      escapeCsvCell(row.totalTokens),
      escapeCsvCell(row.lastUsedAt),
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `consumo-ia-piso11-${filters.from || "inicio"}-${filters.to || "hoy"}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return {
    filters,
    activePreset,
    data,
    loading,
    error,
    reload,
    applyPreset,
    updateFilter,
    exportCsv,
  };
}
