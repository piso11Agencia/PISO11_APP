import type { ServiceContractItem, ServiceCurrency } from "@/types/brand-workspace";

export type ServiceTotalsByCurrency = Record<ServiceCurrency, number>;

/** Sums service contract items grouped by currency without mixing currencies. */
export function calculateServiceTotalsByCurrency(
  items: readonly Pick<ServiceContractItem, "amount" | "currency">[]
): ServiceTotalsByCurrency {
  const totals: ServiceTotalsByCurrency = {
    ARS: 0,
    USD: 0,
    EUR: 0,
  };

  for (const item of items) {
    if (
      typeof item.amount !== "number" ||
      !Number.isFinite(item.amount) ||
      item.amount < 0
    ) {
      continue;
    }
    totals[item.currency] =
      Math.round((totals[item.currency] + item.amount) * 100) / 100;
  }

  return totals;
}
