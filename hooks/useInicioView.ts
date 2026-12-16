"use client";

import { useMemo, useState } from "react";
import { useDashboard } from "@/components/dashboard/DashboardProvider";
import type { UpcomingDueItem } from "@/components/dashboard/sections/UpcomingDueModal";
import { INICIO_CLIENTS_PAGE_SIZE } from "@/constants/dashboard";
import { useTodayStr } from "@/hooks/useTodayStr";
import {
  computeDueAlertFromStatus,
  monthStats,
  pct,
  toARS,
  urgencyCompare,
  type DueAlertInfo,
} from "@/lib/dashboard/calculations";
import type { HBarItem, InicioFilterKey } from "@/types/dashboard";

const SSR_ALERT_PLACEHOLDER: DueAlertInfo = {
  trafficLight: "al_dia",
  dueDate: null,
  daysUntilDue: null,
  statusLabel: "Al día",
};

export function useInicioView() {
  const {
    data,
    ym,
    role,
    isAdmin,
    canView,
    canEdit,
    openFicha,
    openPaymentForm,
    openExpenseForm,
    openCampaignForm,
    openClientForm,
  } = useDashboard();
  const today = useTodayStr();
  const [filter, setFilter] = useState<InicioFilterKey>("todos");
  const [upcomingModalOpen, setUpcomingModalOpen] = useState(false);
  const [pageState, setPageState] = useState<{
    ym: string;
    filter: InicioFilterKey;
    page: number;
  }>({ ym, filter: "todos", page: 1 });

  const stats = useMemo(
    () =>
      monthStats(
        {
          clients: data.clients,
          payments: data.payments,
          expenses: data.expenses,
          campaigns: data.campaigns,
          usdRate: data.settings.usdRate,
        },
        ym
      ),
    [data, ym]
  );

  const alertsByClientId = useMemo(() => {
    const map: Record<string, DueAlertInfo> = {};
    for (const row of stats.rows) {
      map[row.c.id] = today
        ? computeDueAlertFromStatus(
            row.c,
            ym,
            row.s,
            data.settings.usdRate,
            today
          )
        : SSR_ALERT_PLACEHOLDER;
    }
    return map;
  }, [stats.rows, ym, data.settings.usdRate, today]);

  const upcomingDueItems = useMemo<UpcomingDueItem[]>(() => {
    if (!today) return [];
    return stats.rows
      .map((row) => ({
        client: row.c,
        pendingAmount: row.s.pend,
        alert: alertsByClientId[row.c.id] ?? SSR_ALERT_PLACEHOLDER,
      }))
      .filter((item) => item.alert.trafficLight === "proximo")
      .sort((a, b) =>
        urgencyCompare(
          { alert: a.alert, status: a.client.status, name: a.client.name },
          { alert: b.alert, status: b.client.status, name: b.client.name }
        )
      );
  }, [stats.rows, alertsByClientId, today]);

  const upcomingDueTotal = useMemo(
    () => upcomingDueItems.reduce((sum, item) => sum + item.pendingAmount, 0),
    [upcomingDueItems]
  );

  const filteredRows = useMemo(
    () =>
      stats.rows.filter(
        (r) =>
          filter === "todos" ||
          (filter === "pend" && (r.s.k === "pend" || r.s.k === "parcial")) ||
          (filter === "ok" && r.s.k === "ok") ||
          (filter === "nuevo" && r.c.status === "nuevo")
      ),
    [stats.rows, filter]
  );

  const totalPages = Math.max(
    1,
    Math.ceil(filteredRows.length / INICIO_CLIENTS_PAGE_SIZE)
  );
  const rawPage =
    pageState.ym === ym && pageState.filter === filter ? pageState.page : 1;
  const currentPage = Math.min(Math.max(1, rawPage), totalPages);

  const paginatedRows = useMemo(() => {
    const start = (currentPage - 1) * INICIO_CLIENTS_PAGE_SIZE;
    return filteredRows.slice(start, start + INICIO_CLIENTS_PAGE_SIZE);
  }, [filteredRows, currentPage]);

  const setPage = (nextPage: number) => {
    setPageState({ ym, filter, page: nextPage });
  };

  const handleFilterChange = (nextFilter: InicioFilterKey) => {
    setFilter(nextFilter);
    setPageState({ ym, filter: nextFilter, page: 1 });
  };

  const originItems = useMemo<HBarItem[]>(() => {
    const map: Record<string, number> = {};
    for (const r of stats.rows) {
      const origin = r.c.origin || "Sin dato";
      map[origin] = (map[origin] || 0) + r.s.exp;
    }
    return Object.entries(map)
      .map(([l, v]) => ({ l, v }))
      .sort((a, b) => b.v - a.v);
  }, [stats.rows]);

  const categoryItems = useMemo<HBarItem[]>(() => {
    const map: Record<string, number> = {};
    for (const x of data.expenses) {
      if (x.date && x.date.slice(0, 7) === ym) {
        map[x.category] =
          (map[x.category] || 0) +
          toARS(x.amount, x.currency, data.settings.usdRate);
      }
    }
    return Object.entries(map)
      .map(([l, v]) => ({ l, v }))
      .sort((a, b) => b.v - a.v);
  }, [data.expenses, data.settings.usdRate, ym]);

  const collectionPct = pct(stats.colExp, stats.exp);
  const clientsWithChargeCount = stats.rows.filter((r) => r.s.exp > 0).length;

  const expensesCount = useMemo(
    () =>
      data.expenses.filter((x) => x.date && x.date.slice(0, 7) === ym).length,
    [data.expenses, ym]
  );

  const expensesPctOfCollected =
    stats.col > 0 ? pct(stats.gastos, stats.col) : 0;

  const topOrigin = originItems.length
    ? { label: originItems[0].l, value: originItems[0].v }
    : null;

  return {
    ym,
    role,
    isAdmin,
    canCreatePayment: canEdit("cobranzas"),
    canCreateExpense: canEdit("gastos"),
    canCreateCampaign: canEdit("campanas"),
    canCreateClient: canEdit("clientes"),
    canViewReport: canView("costos"),
    canViewFinancialSummary:
      role !== "CLIENTE" &&
      (canView("cobranzas") || canView("gastos") || canView("costos")),
    canFilterCobranzas: role !== "CLIENTE" && canView("cobranzas"),
    totalClientsCount: data.clients.length,
    stats,
    alertsByClientId,
    upcomingDueItems,
    upcomingDueTotal,
    upcomingModalOpen,
    setUpcomingModalOpen,
    filter,
    setFilter: handleFilterChange,
    filteredRows,
    paginatedRows,
    currentPage,
    totalPages,
    pageSize: INICIO_CLIENTS_PAGE_SIZE,
    setPage,
    originItems,
    categoryItems,
    expensesCount,
    expensesPctOfCollected,
    topOrigin,
    collectionPct,
    clientsWithChargeCount,
    openFicha,
    openPaymentForm,
    openExpenseForm,
    openCampaignForm,
    openClientForm,
  };
}
