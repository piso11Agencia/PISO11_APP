"use client";

import { useMemo, useState } from "react";
import { useDashboard } from "@/components/dashboard/DashboardProvider";
import { useTodayStr } from "@/hooks/useTodayStr";
import {
  addM,
  buildReport,
  todayStr,
  ymEnd,
} from "@/lib/dashboard/calculations";
import { buildReportCsv, saveFile } from "@/lib/dashboard/exporters";
import { generateReportPdf, reportPdfFilename } from "@/lib/dashboard/pdf";
import type { ReportPresetKey } from "@/types/dashboard";

export function useReportView() {
  const { data, openFicha } = useDashboard();
  const today = useTodayStr();
  const [fromOverride, setFrom] = useState<string | null>(null);
  const [toOverride, setTo] = useState<string | null>(null);
  const from = fromOverride ?? (today ? `${today.slice(0, 7)}-01` : "");
  const to = toOverride ?? today;

  const report = useMemo(
    () =>
      buildReport(
        {
          clients: data.clients,
          payments: data.payments,
          expenses: data.expenses,
          campaigns: data.campaigns,
          usdRate: data.settings.usdRate,
        },
        from,
        to
      ),
    [data, from, to]
  );

  const applyPreset = (preset: ReportPresetKey) => {
    const today = todayStr();
    const cm = today.slice(0, 7);
    if (preset === "mes") {
      setFrom(`${cm}-01`);
      setTo(today);
    } else if (preset === "ant") {
      const pm = addM(cm, -1);
      setFrom(`${pm}-01`);
      setTo(ymEnd(pm));
    } else if (preset === "3m") {
      setFrom(`${addM(cm, -2)}-01`);
      setTo(today);
    } else {
      setFrom(`${today.slice(0, 4)}-01-01`);
      setTo(today);
    }
  };

  const handleExportCsv = () => {
    saveFile(
      `informe-${report.from}_a_${report.to}.csv`,
      buildReportCsv(report, data.clients)
    );
  };

  const handleExportPdf = () => {
    const blob = generateReportPdf({
      report,
      clients: data.clients,
      usdRate: data.settings.usdRate,
    });
    saveFile(reportPdfFilename(report.from, report.to), blob);
  };

  return {
    report,
    setFrom,
    setTo,
    applyPreset,
    openFicha,
    handleExportCsv,
    handleExportPdf,
  };
}
