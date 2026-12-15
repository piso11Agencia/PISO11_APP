"use client";

import { useMemo, useState } from "react";
import { useDashboard } from "@/components/dashboard/DashboardProvider";
import { buildProjection } from "@/lib/dashboard/calculations";

export function useProjectionView() {
  const { data } = useDashboard();
  const [months, setMonths] = useState(6);
  const [pct, setPct] = useState("0");
  const [every, setEvery] = useState("3");
  const [gastosInput, setGastosInput] = useState<string | null>(null);

  const result = useMemo(
    () =>
      buildProjection(
        {
          clients: data.clients,
          expenses: data.expenses,
          usdRate: data.settings.usdRate,
        },
        {
          months,
          pct: pct === "" ? 0 : Number(pct),
          every: every === "" ? 3 : Number(every),
          gastos:
            gastosInput === null || gastosInput === ""
              ? null
              : Number(gastosInput),
        }
      ),
    [data, months, pct, every, gastosInput]
  );

  const maxBar = useMemo(
    () =>
      Math.max(...result.out.map((o) => Math.max(o.inc, o.g)), 1),
    [result.out]
  );

  const totalIncome = useMemo(
    () => result.out.reduce((sum, o) => sum + o.inc, 0),
    [result.out]
  );

  const totalNet = useMemo(
    () => result.out.reduce((sum, o) => sum + o.net, 0),
    [result.out]
  );

  return {
    months,
    setMonths,
    pct,
    setPct,
    every,
    setEvery,
    gastosValue: gastosInput === null ? String(result.g) : gastosInput,
    setGastosInput,
    result,
    maxBar,
    totalIncome,
    totalNet,
  };
}
