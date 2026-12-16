export type ServicePlanCurrency = "ARS" | "USD" | "EUR";

export interface ServicePlanRecord {
  id: string;
  name: string;
  category: string;
  suggestedPeriod: string;
  suggestedCurrency: ServicePlanCurrency;
  referencePrice?: number | null;
  notes?: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
  updatedBy: string;
}

export interface ServicePlanInput {
  name: string;
  category: string;
  suggestedPeriod?: string;
  suggestedCurrency?: ServicePlanCurrency;
  referencePrice?: number | null;
  notes?: string;
  active?: boolean;
}

export type ServicePlanUpdateInput = Partial<ServicePlanInput>;
