"use client";

import { useMemo } from "react";
import { useDashboard } from "@/components/dashboard/DashboardProvider";
import { num, toARS } from "@/lib/dashboard/calculations";

export function useCampaignsView() {
  const { data, ym, openCampaignForm } = useDashboard();
  const usdRate = data.settings.usdRate;

  const campaigns = useMemo(
    () =>
      data.campaigns
        .filter((x) => x.date && x.date.slice(0, 7) === ym)
        .slice()
        .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)),
    [data.campaigns, ym]
  );

  const totals = useMemo(() => {
    let spend = 0;
    let revenue = 0;
    let leads = 0;
    const byPlatform: Record<
      string,
      { spend: number; revenue: number; leads: number }
    > = {};

    for (const x of campaigns) {
      const sp = toARS(x.spend, x.currency, usdRate);
      const rv = toARS(x.revenue, x.currency, usdRate);
      const ld = num(x.leads);
      spend += sp;
      revenue += rv;
      leads += ld;

      const key = x.platform || "Otro";
      if (!byPlatform[key]) {
        byPlatform[key] = { spend: 0, revenue: 0, leads: 0 };
      }
      byPlatform[key].spend += sp;
      byPlatform[key].revenue += rv;
      byPlatform[key].leads += ld;
    }

    return {
      spend,
      revenue,
      leads,
      platforms: Object.entries(byPlatform).map(([platform, vals]) => ({
        platform,
        ...vals,
      })),
    };
  }, [campaigns, usdRate]);

  return {
    ym,
    usdRate,
    clients: data.clients,
    campaigns,
    totals,
    openCampaignForm,
  };
}
