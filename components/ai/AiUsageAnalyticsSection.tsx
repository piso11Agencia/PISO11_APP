"use client";

import { useMemo, useState } from "react";
import { TokenCharts } from "@/components/ai/TokenCharts";
import { AI_USAGE_COPY } from "@/constants/ai";
import { useAiUsage, type UsageDatePreset } from "@/hooks/useAiUsage";
import type { AiUsageByUser } from "@/types/ai";

type SortColumn =
  | "userName"
  | "userRole"
  | "requests"
  | "promptTokens"
  | "completionTokens"
  | "totalTokens"
  | "lastUsedAt";

const DATE_PRESETS: Array<{ id: UsageDatePreset; label: string }> = [
  { id: "all", label: AI_USAGE_COPY.presetAll },
  { id: "current_month", label: AI_USAGE_COPY.presetCurrentMonth },
  { id: "last_30", label: AI_USAGE_COPY.presetLast30Days },
  { id: "prev_month", label: AI_USAGE_COPY.presetPrevMonth },
];

function formatDateTime(iso: string): string {
  if (!iso) return "—";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleString("es-AR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

export function AiUsageAnalyticsSection() {
  const {
    filters,
    activePreset,
    data,
    loading,
    error,
    reload,
    applyPreset,
    updateFilter,
    exportCsv,
  } = useAiUsage();

  const [sortColumn, setSortColumn] = useState<SortColumn>("totalTokens");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");

  const handleSort = (column: SortColumn) => {
    if (sortColumn === column) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
      return;
    }
    setSortColumn(column);
    setSortDirection(column === "userName" || column === "userRole" ? "asc" : "desc");
  };

  const sortedUsers = useMemo<AiUsageByUser[]>(() => {
    if (!data?.byUser) return [];
    const copy = [...data.byUser];
    copy.sort((a, b) => {
      const av = a[sortColumn];
      const bv = b[sortColumn];
      let cmp = 0;
      if (typeof av === "number" && typeof bv === "number") {
        cmp = av - bv;
      } else {
        cmp = String(av).localeCompare(String(bv), "es");
      }
      return sortDirection === "asc" ? cmp : -cmp;
    });
    return copy;
  }, [data, sortColumn, sortDirection]);

  const sortIndicator = (col: SortColumn) => {
    if (sortColumn !== col) return "";
    return sortDirection === "asc" ? " ↑" : " ↓";
  };

  return (
    <div className="space-y-5">
      {/* Filters Bar */}
      <div className="rounded-2xl border border-white/10 bg-[#14141d] p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {DATE_PRESETS.map((preset) => {
              const active = activePreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset.id)}
                  className={
                    active
                      ? "rounded-lg bg-[#b8ff1f] px-3 py-1.5 text-xs font-bold text-[#0b0b12]"
                      : "rounded-lg border border-white/10 bg-[#0b0b12] px-3 py-1.5 text-xs font-medium text-[#b4b4c4] transition hover:border-white/25 hover:text-[#f4f4f8]"
                  }
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={exportCsv}
            disabled={!data?.byUser.length}
            className="rounded-xl border border-white/15 bg-[#0b0b12] px-3.5 py-2 text-xs font-semibold text-[#f4f4f8] transition hover:border-[#b8ff1f]/60 hover:text-[#b8ff1f] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {AI_USAGE_COPY.exportCsv}
          </button>
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="flex flex-col gap-1 text-xs text-[#b4b4c4]">
            <span>Desde</span>
            <input
              type="date"
              value={filters.from}
              onChange={(e) => updateFilter("from", e.target.value)}
              className="rounded-xl border border-white/15 bg-[#0b0b12] px-3 py-2 text-xs text-[#f4f4f8] focus:border-[#b8ff1f] focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs text-[#b4b4c4]">
            <span>Hasta</span>
            <input
              type="date"
              value={filters.to}
              onChange={(e) => updateFilter("to", e.target.value)}
              className="rounded-xl border border-white/15 bg-[#0b0b12] px-3 py-2 text-xs text-[#f4f4f8] focus:border-[#b8ff1f] focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs text-[#b4b4c4]">
            <span>Proveedor</span>
            <select
              value={filters.providerId}
              onChange={(e) => updateFilter("providerId", e.target.value)}
              className="rounded-xl border border-white/15 bg-[#0b0b12] px-3 py-2 text-xs text-[#f4f4f8] focus:border-[#b8ff1f] focus:outline-none"
            >
              <option value="">{AI_USAGE_COPY.filterAllProviders}</option>
              {data?.filters.providers.map((p) => (
                <option key={p.providerId} value={p.providerId}>
                  {p.providerName}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs text-[#b4b4c4]">
            <span>Usuario</span>
            <select
              value={filters.userId}
              onChange={(e) => updateFilter("userId", e.target.value)}
              className="rounded-xl border border-white/15 bg-[#0b0b12] px-3 py-2 text-xs text-[#f4f4f8] focus:border-[#b8ff1f] focus:outline-none"
            >
              <option value="">{AI_USAGE_COPY.filterAllUsers}</option>
              {data?.filters.users.map((u) => (
                <option key={u.userId} value={u.userId}>
                  {u.userName || u.userEmail}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-500/35 bg-rose-950/50 px-4 py-3 text-xs text-rose-200"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void reload()}
            className="rounded-lg border border-rose-400/30 bg-[#0b0b12] px-2.5 py-1 font-semibold text-rose-200 hover:bg-rose-900/40"
          >
            Reintentar
          </button>
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-white/10 bg-[#14141d] p-8 text-center text-sm text-[#b4b4c4]">
          {AI_USAGE_COPY.loading}
        </div>
      ) : !data || data.summary.totalRequests === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#14141d] p-8 text-center text-sm text-[#b4b4c4]">
          {AI_USAGE_COPY.emptyState}
        </div>
      ) : (
        <>
          {/* KPIs */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-[#b8ff1f]/25 bg-[#14141d] p-4">
              <p className="text-xs font-medium text-[#b4b4c4]">
                {AI_USAGE_COPY.kpiTotalTokens}
              </p>
              <p className="mt-1.5 text-2xl font-extrabold tabular-nums text-[#b8ff1f]">
                {data.summary.totalTokens.toLocaleString("es-AR")}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#14141d] p-4">
              <p className="text-xs font-medium text-[#b4b4c4]">
                {AI_USAGE_COPY.kpiPromptTokens}
              </p>
              <p className="mt-1.5 text-2xl font-extrabold tabular-nums text-[#f4f4f8]">
                {data.summary.promptTokens.toLocaleString("es-AR")}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#14141d] p-4">
              <p className="text-xs font-medium text-[#b4b4c4]">
                {AI_USAGE_COPY.kpiCompletionTokens}
              </p>
              <p className="mt-1.5 text-2xl font-extrabold tabular-nums text-[#f4f4f8]">
                {data.summary.completionTokens.toLocaleString("es-AR")}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#14141d] p-4">
              <p className="text-xs font-medium text-[#b4b4c4]">
                {AI_USAGE_COPY.kpiTotalRequests}
              </p>
              <p className="mt-1.5 text-2xl font-extrabold tabular-nums text-[#f4f4f8]">
                {data.summary.totalRequests.toLocaleString("es-AR")}
              </p>
              {data.summary.estimatedRequests > 0 && (
                <p className="mt-1 text-[11px] text-[#b4b4c4]/75">
                  {data.summary.estimatedRequests} con conteo estimado
                </p>
              )}
            </div>
          </div>

          {/* Charts */}
          <TokenCharts byUser={data.byUser} byProvider={data.byProvider} />

          {/* Detailed Table */}
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#14141d]">
            <div className="border-b border-white/10 px-5 py-3.5">
              <h4 className="text-sm font-bold text-[#f4f4f8]">
                {AI_USAGE_COPY.tableTitle}
              </h4>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 bg-[#0b0b12] text-[#b4b4c4]">
                    <th className="px-4 py-3 font-semibold">
                      <button
                        type="button"
                        onClick={() => handleSort("userName")}
                        className="hover:text-[#f4f4f8]"
                      >
                        Usuario{sortIndicator("userName")}
                      </button>
                    </th>
                    <th className="px-4 py-3 font-semibold">
                      <button
                        type="button"
                        onClick={() => handleSort("userRole")}
                        className="hover:text-[#f4f4f8]"
                      >
                        Rol{sortIndicator("userRole")}
                      </button>
                    </th>
                    <th className="px-4 py-3 text-right font-semibold">
                      <button
                        type="button"
                        onClick={() => handleSort("requests")}
                        className="hover:text-[#f4f4f8]"
                      >
                        Consultas{sortIndicator("requests")}
                      </button>
                    </th>
                    <th className="px-4 py-3 text-right font-semibold">
                      <button
                        type="button"
                        onClick={() => handleSort("promptTokens")}
                        className="hover:text-[#f4f4f8]"
                      >
                        Entrada{sortIndicator("promptTokens")}
                      </button>
                    </th>
                    <th className="px-4 py-3 text-right font-semibold">
                      <button
                        type="button"
                        onClick={() => handleSort("completionTokens")}
                        className="hover:text-[#f4f4f8]"
                      >
                        Salida{sortIndicator("completionTokens")}
                      </button>
                    </th>
                    <th className="px-4 py-3 text-right font-semibold">
                      <button
                        type="button"
                        onClick={() => handleSort("totalTokens")}
                        className="hover:text-[#f4f4f8]"
                      >
                        Total Tokens{sortIndicator("totalTokens")}
                      </button>
                    </th>
                    <th className="px-4 py-3 text-right font-semibold">
                      <button
                        type="button"
                        onClick={() => handleSort("lastUsedAt")}
                        className="hover:text-[#f4f4f8]"
                      >
                        Último uso{sortIndicator("lastUsedAt")}
                      </button>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {sortedUsers.map((row) => (
                    <tr
                      key={row.userId}
                      className="transition hover:bg-white/[0.03]"
                    >
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#f4f4f8]">
                          {row.userName || row.userEmail}
                        </p>
                        {row.userName && (
                          <p className="text-[11px] text-[#b4b4c4]/75">
                            {row.userEmail}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-[#b4b4c4]">
                        {row.userRole || "—"}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-[#f4f4f8]">
                        {row.requests.toLocaleString("es-AR")}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-[#b4b4c4]">
                        {row.promptTokens.toLocaleString("es-AR")}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-[#b4b4c4]">
                        {row.completionTokens.toLocaleString("es-AR")}
                      </td>
                      <td className="px-4 py-3 text-right font-bold tabular-nums text-[#b8ff1f]">
                        {row.totalTokens.toLocaleString("es-AR")}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-[#b4b4c4]">
                        {formatDateTime(row.lastUsedAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
