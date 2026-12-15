"use client";

import { useMemo } from "react";
import { useDashboard } from "@/components/dashboard/DashboardProvider";
import { useTodayStr } from "@/hooks/useTodayStr";
import {
  calEvents,
  stOf,
  toARS,
} from "@/lib/dashboard/calculations";

export function useCalendarView() {
  const { data, ym, openFicha } = useDashboard();
  const today = useTodayStr();

  const calendar = useMemo(() => {
    if (!ym || !today) {
      return { firstDayOffset: 0, days: [], nod: [] };
    }
    const [y, m] = ym.split("-").map(Number);
    const firstDayOffset = (new Date(y, m - 1, 1).getDay() + 6) % 7;
    const { ev, nod, dim } = calEvents(data.clients, ym, today);

    const days = Array.from({ length: dim }, (_, idx) => {
      const day = idx + 1;
      const ds = `${ym}-${String(day).padStart(2, "0")}`;
      const list = ev[day] || [];
      const total = list.reduce(
        (sum, item) =>
          sum + toARS(item.amt, item.c.currency, data.settings.usdRate),
        0
      );

      const events = list.map((item) => {
        const st = stOf(
          item.c,
          ym,
          data.payments,
          data.settings.usdRate,
          today
        );
        const cls =
          item.k === "m"
            ? st.k === "ok"
              ? "paid"
              : (st.k === "pend" || st.k === "parcial") && ds < today
                ? "late"
                : ""
            : "";
        return {
          ...item,
          cls,
        };
      });

      return {
        day,
        ds,
        isToday: ds === today,
        total,
        events,
      };
    });

    return {
      firstDayOffset,
      days,
      nod,
    };
  }, [data.clients, data.payments, data.settings.usdRate, ym, today]);

  return {
    ...calendar,
    openFicha,
  };
}
