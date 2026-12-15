"use client";

import { useMemo, useState } from "react";
import { useDashboard } from "@/components/dashboard/DashboardProvider";
import { DEFAULT_TABLE_PAGE_SIZE } from "@/constants/dashboard";
import { monthStats, paysIn } from "@/lib/dashboard/calculations";
import { buildCobrosCsv, saveFile } from "@/lib/dashboard/exporters";

export function usePaymentsView() {
  const { data, ym, openFicha, openPaymentForm } = useDashboard();
  const [pendingPageState, setPendingPageState] = useState<{
    ym: string;
    page: number;
  }>({ ym, page: 1 });
  const [paymentsPageState, setPaymentsPageState] = useState<{
    ym: string;
    page: number;
  }>({ ym, page: 1 });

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

  const pendingRows = useMemo(
    () => stats.rows.filter((r) => r.s.k === "pend" || r.s.k === "parcial"),
    [stats.rows]
  );

  const payments = useMemo(
    () =>
      paysIn(data.payments, ym)
        .slice()
        .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)),
    [data.payments, ym]
  );

  const pendingTotalPages = Math.max(
    1,
    Math.ceil(pendingRows.length / DEFAULT_TABLE_PAGE_SIZE)
  );
  const pendingPage = Math.min(
    Math.max(1, pendingPageState.ym === ym ? pendingPageState.page : 1),
    pendingTotalPages
  );
  const paginatedPendingRows = useMemo(() => {
    const start = (pendingPage - 1) * DEFAULT_TABLE_PAGE_SIZE;
    return pendingRows.slice(start, start + DEFAULT_TABLE_PAGE_SIZE);
  }, [pendingRows, pendingPage]);

  const paymentsTotalPages = Math.max(
    1,
    Math.ceil(payments.length / DEFAULT_TABLE_PAGE_SIZE)
  );
  const paymentsPage = Math.min(
    Math.max(1, paymentsPageState.ym === ym ? paymentsPageState.page : 1),
    paymentsTotalPages
  );
  const paginatedPayments = useMemo(() => {
    const start = (paymentsPage - 1) * DEFAULT_TABLE_PAGE_SIZE;
    return payments.slice(start, start + DEFAULT_TABLE_PAGE_SIZE);
  }, [payments, paymentsPage]);

  const handleExportCsv = () => {
    saveFile(
      `cobros-${ym}.csv`,
      buildCobrosCsv(data.payments, data.clients, ym)
    );
  };

  return {
    ym,
    clients: data.clients,
    stats,
    pendingRows,
    paginatedPendingRows,
    pendingPage,
    pendingTotalPages,
    setPendingPage: (page: number) => setPendingPageState({ ym, page }),
    payments,
    paginatedPayments,
    paymentsPage,
    paymentsTotalPages,
    setPaymentsPage: (page: number) => setPaymentsPageState({ ym, page }),
    pageSize: DEFAULT_TABLE_PAGE_SIZE,
    openFicha,
    openPaymentForm,
    handleExportCsv,
  };
}
