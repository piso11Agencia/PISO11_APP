import { getAdminDb } from "@/lib/firebase-admin";
import type {
  ServicePlanCurrency,
  ServicePlanInput,
  ServicePlanRecord,
  ServicePlanUpdateInput,
} from "@/types/service-plans";

const COLLECTION = "servicePlans";

function normalizeCurrency(value: unknown): ServicePlanCurrency {
  if (value === "USD" || value === "EUR" || value === "ARS") {
    return value;
  }
  return "ARS";
}

function toServicePlanRecord(
  id: string,
  data: Record<string, unknown> | undefined
): ServicePlanRecord {
  const referencePrice =
    typeof data?.referencePrice === "number" &&
    Number.isFinite(data.referencePrice) &&
    data.referencePrice >= 0
      ? data.referencePrice
      : data?.referencePrice === null
        ? null
        : undefined;

  return {
    id,
    name: typeof data?.name === "string" ? data.name : "",
    category: typeof data?.category === "string" ? data.category : "Otros",
    suggestedPeriod:
      typeof data?.suggestedPeriod === "string" ? data.suggestedPeriod : "Mensual",
    suggestedCurrency: normalizeCurrency(data?.suggestedCurrency),
    ...(referencePrice !== undefined ? { referencePrice } : {}),
    ...(typeof data?.notes === "string" && data.notes.length > 0
      ? { notes: data.notes }
      : {}),
    active: data?.active !== false,
    createdAt: typeof data?.createdAt === "string" ? data.createdAt : "",
    updatedAt: typeof data?.updatedAt === "string" ? data.updatedAt : "",
    updatedBy: typeof data?.updatedBy === "string" ? data.updatedBy : "",
  };
}

function stripUndefined<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      result[key] = value;
    }
  }
  return result;
}

/** Lists service plans from Firestore, sorted active first and then alphabetically by name. */
export async function listServicePlans(options?: {
  activeOnly?: boolean;
}): Promise<ServicePlanRecord[]> {
  const snapshot = await getAdminDb().collection(COLLECTION).get();
  let plans = snapshot.docs.map((doc) =>
    toServicePlanRecord(doc.id, doc.data() as Record<string, unknown>)
  );

  if (options?.activeOnly) {
    plans = plans.filter((plan) => plan.active);
  }

  plans.sort((a, b) => {
    if (a.active !== b.active) {
      return a.active ? -1 : 1;
    }
    return a.name.localeCompare(b.name, "es");
  });

  return plans;
}

/** Creates a new service plan document in Firestore. */
export async function createServicePlan(
  input: ServicePlanInput,
  updatedBy: string
): Promise<ServicePlanRecord> {
  const db = getAdminDb();
  const docRef = db.collection(COLLECTION).doc();
  const now = new Date().toISOString();

  const record: ServicePlanRecord = {
    id: docRef.id,
    name: input.name,
    category: input.category,
    suggestedPeriod: input.suggestedPeriod ?? "Mensual",
    suggestedCurrency: input.suggestedCurrency ?? "ARS",
    ...(input.referencePrice !== undefined
      ? { referencePrice: input.referencePrice }
      : {}),
    ...(input.notes !== undefined ? { notes: input.notes } : {}),
    active: input.active ?? true,
    createdAt: now,
    updatedAt: now,
    updatedBy,
  };

  await docRef.set(
    stripUndefined({
      name: record.name,
      category: record.category,
      suggestedPeriod: record.suggestedPeriod,
      suggestedCurrency: record.suggestedCurrency,
      referencePrice: record.referencePrice,
      notes: record.notes,
      active: record.active,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
      updatedBy: record.updatedBy,
    })
  );

  return record;
}

/** Updates an existing service plan document in Firestore, or returns null if not found. */
export async function updateServicePlan(
  planId: string,
  patch: ServicePlanUpdateInput,
  updatedBy: string
): Promise<ServicePlanRecord | null> {
  const docRef = getAdminDb().collection(COLLECTION).doc(planId);
  const snap = await docRef.get();
  if (!snap.exists) {
    return null;
  }

  const now = new Date().toISOString();
  const updatePayload = stripUndefined({
    ...patch,
    updatedAt: now,
    updatedBy,
  });

  await docRef.set(updatePayload, { merge: true });
  const updatedSnap = await docRef.get();
  return toServicePlanRecord(
    updatedSnap.id,
    updatedSnap.data() as Record<string, unknown> | undefined
  );
}

/** Deletes a service plan document from Firestore, returning false if it did not exist. */
export async function deleteServicePlan(planId: string): Promise<boolean> {
  const docRef = getAdminDb().collection(COLLECTION).doc(planId);
  const snap = await docRef.get();
  if (!snap.exists) {
    return false;
  }
  await docRef.delete();
  return true;
}
