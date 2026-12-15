"use client";

import { useMemo, useState } from "react";
import { useDashboard } from "@/components/dashboard/DashboardProvider";
import { DEFAULT_TABLE_PAGE_SIZE } from "@/constants/dashboard";
import { useTodayStr } from "@/hooks/useTodayStr";
import {
  expOf,
  getClientDueAlert,
  toARS,
  todayStr,
  urgencyCompare,
  type DueAlertInfo,
} from "@/lib/dashboard/calculations";
import { buildClientesCsv, saveFile } from "@/lib/dashboard/exporters";

const SSR_ALERT_PLACEHOLDER: DueAlertInfo = {
  trafficLight: "al_dia",
  dueDate: null,
  daysUntilDue: null,
  statusLabel: "Al día",
};

export function useClientsView() {
  const { data, isAdmin, openFicha, openClientForm } = useDashboard();
  const today = useTodayStr();
  const [query, setQuery] = useState("");
  const [pageState, setPageState] = useState<{ query: string; page: number }>({
    query: "",
    page: 1,
  });

  const currentYm = today ? today.slice(0, 7) : "";

  const alertsByClientId = useMemo(() => {
    const map: Record<string, DueAlertInfo> = {};
    for (const c of data.clients) {
      map[c.id] =
        today && currentYm
          ? getClientDueAlert(
              c,
              currentYm,
              data.payments,
              data.settings.usdRate,
              today
            )
          : SSR_ALERT_PLACEHOLDER;
    }
    return map;
  }, [data.clients, data.payments, data.settings.usdRate, currentYm, today]);

  const filteredClients = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.clients
      .filter(
        (c) =>
          !q ||
          [c.name, c.contact, c.origin].join(" ").toLowerCase().includes(q)
      )
      .slice()
      .sort((a, b) =>
        urgencyCompare(
          {
            alert: alertsByClientId[a.id] ?? SSR_ALERT_PLACEHOLDER,
            status: a.status,
            name: a.name,
          },
          {
            alert: alertsByClientId[b.id] ?? SSR_ALERT_PLACEHOLDER,
            status: b.status,
            name: b.name,
          }
        )
      );
  }, [data.clients, query, alertsByClientId]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredClients.length / DEFAULT_TABLE_PAGE_SIZE)
  );
  const rawPage = pageState.query === query ? pageState.page : 1;
  const currentPage = Math.min(Math.max(1, rawPage), totalPages);

  const paginatedClients = useMemo(() => {
    const start = (currentPage - 1) * DEFAULT_TABLE_PAGE_SIZE;
    return filteredClients.slice(start, start + DEFAULT_TABLE_PAGE_SIZE);
  }, [filteredClients, currentPage]);

  const handleQueryChange = (nextQuery: string) => {
    setQuery(nextQuery);
    setPageState({ query: nextQuery, page: 1 });
  };

  const setPage = (nextPage: number) => {
    setPageState({ query, page: nextPage });
  };

  const expectedThisMonthTotal = useMemo(() => {
    const ym = currentYm || todayStr().slice(0, 7);
    return filteredClients
      .filter((c) => c.status !== "saliente" && c.status !== "pausado")
      .reduce((sum, c) => {
        const e = expOf(c, ym);
        return sum + toARS(e.amt, e.cur, data.settings.usdRate);
      }, 0);
  }, [filteredClients, data.settings.usdRate, currentYm]);

  const handleExportCsv = () => {
    saveFile(`clientes-${todayStr()}.csv`, buildClientesCsv(data.clients));
  };

  return {
    isAdmin,
    totalClientsCount: data.clients.length,
    query,
    setQuery: handleQueryChange,
    filteredClients,
    paginatedClients,
    alertsByClientId,
    currentPage,
    totalPages,
    pageSize: DEFAULT_TABLE_PAGE_SIZE,
    setPage,
    expectedThisMonthTotal,
    openFicha,
    openClientForm,
    handleExportCsv,
  };
}
