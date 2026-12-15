"use client";

import { useMemo } from "react";
import { useDashboard } from "@/components/dashboard/DashboardProvider";
import { toARS } from "@/lib/dashboard/calculations";
import { buildGastosCsv, saveFile } from "@/lib/dashboard/exporters";
import type { HBarItem } from "@/types/dashboard";

export function useExpensesView() {
  const { data, ym, openExpenseForm } = useDashboard();

  const expenses = useMemo(
    () =>
      data.expenses
        .filter((x) => x.date && x.date.slice(0, 7) === ym)
        .slice()
        .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)),
    [data.expenses, ym]
  );

  const total = useMemo(
    () =>
      expenses.reduce(
        (sum, x) => sum + toARS(x.amount, x.currency, data.settings.usdRate),
        0
      ),
    [expenses, data.settings.usdRate]
  );

  const categoryItems = useMemo<HBarItem[]>(() => {
    const map: Record<string, number> = {};
    for (const x of expenses) {
      map[x.category] =
        (map[x.category] || 0) +
        toARS(x.amount, x.currency, data.settings.usdRate);
    }
    return Object.entries(map)
      .map(([l, v]) => ({ l, v }))
      .sort((a, b) => b.v - a.v);
  }, [expenses, data.settings.usdRate]);

  const handleExportCsv = () => {
    saveFile(
      `gastos-${ym}.csv`,
      buildGastosCsv(data.expenses, data.clients, ym)
    );
  };

  return {
    ym,
    clients: data.clients,
    expenses,
    total,
    categoryItems,
    openExpenseForm,
    handleExportCsv,
  };
}
