import { getAdminDb } from "@/lib/firebase-admin";
import type { AiUsageQueryInput } from "@/lib/schemas/ai";
import type {
  AiProviderType,
  AiUsageByProvider,
  AiUsageByUser,
  AiUsageLogRecord,
  AiUsageResponse,
  AiUsageSummary,
} from "@/types/ai";

const AI_USAGE_LOGS_COLLECTION = "aiUsageLogs";
const AI_PROVIDERS_COLLECTION = "aiProviders";

export function estimateTokensFromChars(chars: number): number {
  return Math.ceil(Math.max(0, chars) / 4);
}

export async function recordAiUsageLog(
  input: Omit<AiUsageLogRecord, "id" | "createdAt">
): Promise<void> {
  try {
    const db = getAdminDb();
    const docRef = db.collection(AI_USAGE_LOGS_COLLECTION).doc();
    const record: Omit<AiUsageLogRecord, "id"> = {
      ...input,
      createdAt: new Date().toISOString(),
    };
    await docRef.set(record);
  } catch (err) {
    console.error("[ai-usage] Failed to persist aiUsageLogs record:", err);
  }
}

export async function queryAiUsageAnalytics(
  filters: AiUsageQueryInput
): Promise<AiUsageResponse> {
  const db = getAdminDb();

  let query = db
    .collection(AI_USAGE_LOGS_COLLECTION)
    .orderBy("createdAt", "desc");

  if (filters.from) {
    query = query.where("createdAt", ">=", `${filters.from}T00:00:00.000Z`);
  }
  if (filters.to) {
    query = query.where("createdAt", "<=", `${filters.to}T23:59:59.999Z`);
  }

  const [logsSnap, providersSnap] = await Promise.all([
    query.get(),
    db.collection(AI_PROVIDERS_COLLECTION).get(),
  ]);

  const usersFilterMap = new Map<
    string,
    { userId: string; userName: string; userEmail: string }
  >();
  const providersFilterMap = new Map<
    string,
    { providerId: string; providerName: string; providerType: AiProviderType }
  >();

  for (const pDoc of providersSnap.docs) {
    const data = pDoc.data() as {
      name?: string;
      type?: AiProviderType;
    };
    providersFilterMap.set(pDoc.id, {
      providerId: pDoc.id,
      providerName: data.name?.trim() || pDoc.id,
      providerType: data.type ?? "custom",
    });
  }

  const summary: AiUsageSummary = {
    totalTokens: 0,
    promptTokens: 0,
    completionTokens: 0,
    totalRequests: 0,
    estimatedRequests: 0,
  };

  const byUserMap = new Map<string, AiUsageByUser>();
  const byProviderMap = new Map<string, AiUsageByProvider>();

  for (const doc of logsSnap.docs) {
    const log = doc.data() as Partial<AiUsageLogRecord>;
    const userId = typeof log.userId === "string" ? log.userId : "unknown";
    const userEmail = typeof log.userEmail === "string" ? log.userEmail : "";
    const userName =
      typeof log.userName === "string" && log.userName.trim()
        ? log.userName
        : userEmail || userId;
    const userRole = typeof log.userRole === "string" ? log.userRole : "";
    const providerId =
      typeof log.providerId === "string" ? log.providerId : "unknown";
    const providerName =
      typeof log.providerName === "string" && log.providerName.trim()
        ? log.providerName
        : providerId;
    const providerType = (log.providerType ?? "custom") as AiProviderType;

    usersFilterMap.set(userId, { userId, userName, userEmail });
    if (!providersFilterMap.has(providerId)) {
      providersFilterMap.set(providerId, {
        providerId,
        providerName,
        providerType,
      });
    }

    if (filters.providerId && providerId !== filters.providerId) continue;
    if (filters.userId && userId !== filters.userId) continue;

    const promptTokens =
      typeof log.promptTokens === "number" ? log.promptTokens : 0;
    const completionTokens =
      typeof log.completionTokens === "number" ? log.completionTokens : 0;
    const totalTokens =
      typeof log.totalTokens === "number"
        ? log.totalTokens
        : promptTokens + completionTokens;
    const isEstimated = Boolean(log.isEstimated);
    const createdAt = typeof log.createdAt === "string" ? log.createdAt : "";

    summary.totalTokens += totalTokens;
    summary.promptTokens += promptTokens;
    summary.completionTokens += completionTokens;
    summary.totalRequests += 1;
    if (isEstimated) summary.estimatedRequests += 1;

    const existingUser = byUserMap.get(userId);
    if (existingUser) {
      existingUser.requests += 1;
      existingUser.promptTokens += promptTokens;
      existingUser.completionTokens += completionTokens;
      existingUser.totalTokens += totalTokens;
      if (createdAt > existingUser.lastUsedAt) {
        existingUser.lastUsedAt = createdAt;
      }
    } else {
      byUserMap.set(userId, {
        userId,
        userEmail,
        userName,
        userRole,
        requests: 1,
        promptTokens,
        completionTokens,
        totalTokens,
        lastUsedAt: createdAt,
      });
    }

    const existingProvider = byProviderMap.get(providerId);
    if (existingProvider) {
      existingProvider.requests += 1;
      existingProvider.promptTokens += promptTokens;
      existingProvider.completionTokens += completionTokens;
      existingProvider.totalTokens += totalTokens;
    } else {
      byProviderMap.set(providerId, {
        providerId,
        providerName,
        providerType,
        requests: 1,
        promptTokens,
        completionTokens,
        totalTokens,
      });
    }
  }

  return {
    ok: true,
    summary,
    byUser: Array.from(byUserMap.values()).sort(
      (a, b) => b.totalTokens - a.totalTokens
    ),
    byProvider: Array.from(byProviderMap.values()).sort(
      (a, b) => b.totalTokens - a.totalTokens
    ),
    filters: {
      users: Array.from(usersFilterMap.values()).sort((a, b) =>
        a.userName.localeCompare(b.userName)
      ),
      providers: Array.from(providersFilterMap.values()).sort((a, b) =>
        a.providerName.localeCompare(b.providerName)
      ),
    },
  };
}
