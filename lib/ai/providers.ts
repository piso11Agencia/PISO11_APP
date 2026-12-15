import { createAnthropic } from "@ai-sdk/anthropic";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createOpenAI } from "@ai-sdk/openai";
import type { LanguageModel } from "ai";
import { FieldValue } from "firebase-admin/firestore";
import {
  DEFAULT_PROVIDER_BASE_URLS,
  discoverProviderModels,
  resolveEffectiveBaseUrl,
  testProviderConnection,
} from "@/lib/ai/model-discovery";
import { getAdminDb } from "@/lib/firebase-admin";
import {
  DEFAULT_AI_MODELS,
  type AiSettingsUpdateInput,
  type CreateAiProviderInput,
  type UpdateAiProviderInput,
} from "@/lib/schemas/ai";
import { ServerAuthError } from "@/lib/server-auth";
import type {
  AiConnectionStatus,
  AiProvider,
  AiProviderModel,
  AiProviderRecord,
  AiProvidersSettingsDoc,
  AiProviderType,
  AvailableAiModel,
  MaskedAiProvider,
  MaskedAiSettingsResponse,
} from "@/types/ai";

const AI_PROVIDERS_COLLECTION = "aiProviders";
const AI_SETTINGS_DOC_PATH = ["settings", "aiProviders"] as const;

const LEGACY_PROVIDER_NAMES: Record<AiProvider, string> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  gemini: "Google Gemini",
};

export function maskApiKey(rawKey?: string): string | null {
  const key = rawKey?.trim() ?? "";
  if (!key) return null;
  if (key.length <= 7) {
    return `${key.slice(0, 2)}...${key.slice(-2)}`;
  }
  return `${key.slice(0, 3)}...${key.slice(-4)}`;
}

function isMaskedOrEmpty(value?: string): boolean {
  const trimmed = value?.trim() ?? "";
  return !trimmed || trimmed.includes("...");
}

function toLegacyProvider(type: AiProviderType): AiProvider {
  if (type === "openai" || type === "anthropic" || type === "gemini") {
    return type;
  }
  return "openai";
}

function normalizeProviderDoc(
  id: string,
  data: Partial<AiProviderRecord> | undefined
): AiProviderRecord {
  const type = (data?.type ?? "custom") as AiProviderType;
  const apiKey =
    typeof data?.apiKey === "string" && data.apiKey.trim()
      ? data.apiKey.trim()
      : undefined;
  const models: AiProviderModel[] = Array.isArray(data?.models)
    ? data.models
        .filter(
          (m): m is AiProviderModel =>
            Boolean(m) &&
            typeof m.id === "string" &&
            typeof m.label === "string" &&
            typeof m.isEnabled === "boolean"
        )
        .map((m) => ({
          id: m.id,
          label: m.label,
          isEnabled: m.isEnabled,
        }))
    : [];

  const connectionStatus: AiConnectionStatus = !apiKey
    ? "unconfigured"
    : data?.connectionStatus === "connected" ||
        data?.connectionStatus === "error" ||
        data?.connectionStatus === "unconfigured"
      ? data.connectionStatus
      : "unconfigured";

  return {
    id,
    name: typeof data?.name === "string" && data.name.trim() ? data.name : id,
    type,
    ...(typeof data?.baseUrl === "string" && data.baseUrl.trim()
      ? { baseUrl: data.baseUrl.trim() }
      : {}),
    ...(apiKey ? { apiKey } : {}),
    isActive: typeof data?.isActive === "boolean" ? data.isActive : true,
    connectionStatus,
    ...(typeof data?.lastCheckedAt === "string"
      ? { lastCheckedAt: data.lastCheckedAt }
      : {}),
    ...(typeof data?.lastError === "string" && data.lastError
      ? { lastError: data.lastError }
      : {}),
    models,
    ...(typeof data?.modelsSyncedAt === "string"
      ? { modelsSyncedAt: data.modelsSyncedAt }
      : {}),
    createdAt: typeof data?.createdAt === "string" ? data.createdAt : "",
    updatedAt: typeof data?.updatedAt === "string" ? data.updatedAt : "",
  };
}

export function toMaskedAiProvider(record: AiProviderRecord): MaskedAiProvider {
  const { apiKey, ...rest } = record;
  return {
    ...rest,
    hasApiKey: Boolean(apiKey?.trim()),
    maskedKey: maskApiKey(apiKey),
  };
}

async function migrateLegacyAiProvidersIfEmpty(): Promise<void> {
  const db = getAdminDb();
  const existingSnap = await db.collection(AI_PROVIDERS_COLLECTION).limit(1).get();
  if (!existingSnap.empty) return;

  const legacySnap = await db
    .collection(AI_SETTINGS_DOC_PATH[0])
    .doc(AI_SETTINGS_DOC_PATH[1])
    .get();
  if (!legacySnap.exists) return;

  const legacy = legacySnap.data() as Partial<AiProvidersSettingsDoc> | undefined;
  if (!legacy) return;

  const legacyModels = Array.isArray(legacy.enabledModels)
    ? legacy.enabledModels
    : DEFAULT_AI_MODELS;

  const keyByProvider: Record<AiProvider, string | undefined> = {
    openai:
      typeof legacy.openaiApiKey === "string"
        ? legacy.openaiApiKey.trim() || undefined
        : undefined,
    anthropic:
      typeof legacy.anthropicApiKey === "string"
        ? legacy.anthropicApiKey.trim() || undefined
        : undefined,
    gemini:
      typeof legacy.geminiApiKey === "string"
        ? legacy.geminiApiKey.trim() || undefined
        : undefined,
  };

  const now = new Date().toISOString();
  const batch = db.batch();
  let hasWrites = false;

  for (const providerType of ["openai", "anthropic", "gemini"] as const) {
    const apiKey = keyByProvider[providerType];
    const providerModels: AiProviderModel[] = legacyModels
      .filter((m) => m.provider === providerType)
      .map((m) => ({
        id: m.id,
        label: m.label,
        isEnabled: Boolean(m.isEnabled),
      }));

    if (!apiKey && providerModels.length === 0) continue;

    const docId = `legacy-${providerType}`;
    const docRef = db.collection(AI_PROVIDERS_COLLECTION).doc(docId);
    const record: Omit<AiProviderRecord, "id"> = {
      name: LEGACY_PROVIDER_NAMES[providerType],
      type: providerType,
      baseUrl: DEFAULT_PROVIDER_BASE_URLS[providerType],
      ...(apiKey ? { apiKey } : {}),
      isActive: true,
      connectionStatus: apiKey ? "connected" : "unconfigured",
      models: providerModels,
      createdAt: legacy.updatedAt || now,
      updatedAt: legacy.updatedAt || now,
    };
    batch.set(docRef, record);
    hasWrites = true;
  }

  if (hasWrites) {
    await batch.commit();
  }
}

async function readAllProviderRecords(): Promise<AiProviderRecord[]> {
  await migrateLegacyAiProvidersIfEmpty();
  const snap = await getAdminDb().collection(AI_PROVIDERS_COLLECTION).get();
  return snap.docs
    .map((doc) =>
      normalizeProviderDoc(doc.id, doc.data() as Partial<AiProviderRecord>)
    )
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export async function listAiProviders(): Promise<MaskedAiProvider[]> {
  const records = await readAllProviderRecords();
  return records.map(toMaskedAiProvider);
}

export async function getAiProviderById(
  providerId: string
): Promise<AiProviderRecord | null> {
  const doc = await getAdminDb()
    .collection(AI_PROVIDERS_COLLECTION)
    .doc(providerId)
    .get();
  if (!doc.exists) return null;
  return normalizeProviderDoc(doc.id, doc.data() as Partial<AiProviderRecord>);
}

export async function createAiProvider(
  input: CreateAiProviderInput
): Promise<MaskedAiProvider> {
  const db = getAdminDb();
  const docRef = db.collection(AI_PROVIDERS_COLLECTION).doc();
  const now = new Date().toISOString();

  const cleanKey = input.apiKey?.trim() || undefined;
  const cleanUrl =
    input.baseUrl?.trim().replace(/\/+$/, "") ||
    DEFAULT_PROVIDER_BASE_URLS[input.type] ||
    undefined;

  const record: Omit<AiProviderRecord, "id"> = {
    name: input.name.trim(),
    type: input.type,
    ...(cleanUrl ? { baseUrl: cleanUrl } : {}),
    ...(cleanKey ? { apiKey: cleanKey } : {}),
    isActive: input.isActive ?? true,
    connectionStatus: "unconfigured",
    models: [],
    createdAt: now,
    updatedAt: now,
  };

  await docRef.set(record);
  return toMaskedAiProvider({ id: docRef.id, ...record });
}

export async function updateAiProvider(
  providerId: string,
  input: UpdateAiProviderInput
): Promise<MaskedAiProvider> {
  const db = getAdminDb();
  const docRef = db.collection(AI_PROVIDERS_COLLECTION).doc(providerId);
  const snap = await docRef.get();

  if (!snap.exists) {
    throw new ServerAuthError(
      "El proveedor solicitado no existe.",
      404,
      "ai/provider-not-found"
    );
  }

  const current = normalizeProviderDoc(
    snap.id,
    snap.data() as Partial<AiProviderRecord>
  );
  const now = new Date().toISOString();
  const updates: Record<string, unknown> = {
    updatedAt: now,
  };

  if (typeof input.name === "string") {
    updates.name = input.name.trim();
  }

  if (input.baseUrl === null) {
    if (current.type === "custom") {
      throw new ServerAuthError(
        "La URL base es obligatoria para proveedores personalizados.",
        400,
        "ai/invalid-base-url"
      );
    }
    updates.baseUrl = FieldValue.delete();
  } else if (typeof input.baseUrl === "string") {
    const trimmedUrl = input.baseUrl.trim().replace(/\/+$/, "");
    if (trimmedUrl) {
      updates.baseUrl = trimmedUrl;
    } else if (current.type === "custom") {
      throw new ServerAuthError(
        "La URL base es obligatoria para proveedores personalizados.",
        400,
        "ai/invalid-base-url"
      );
    } else {
      updates.baseUrl = FieldValue.delete();
    }
  }

  if (input.clearApiKey) {
    updates.apiKey = FieldValue.delete();
    updates.connectionStatus = "unconfigured";
    updates.lastError = FieldValue.delete();
  } else if (!isMaskedOrEmpty(input.apiKey)) {
    updates.apiKey = input.apiKey!.trim();
    updates.connectionStatus = "unconfigured";
    updates.lastError = FieldValue.delete();
  }

  if (typeof input.isActive === "boolean") {
    updates.isActive = input.isActive;
  }

  if (Array.isArray(input.enabledModelIds)) {
    const enabledSet = new Set(input.enabledModelIds);
    updates.models = current.models.map((m) => ({
      ...m,
      isEnabled: enabledSet.has(m.id),
    }));
  }

  await docRef.update(updates);
  const updated = await getAiProviderById(providerId);
  if (!updated) {
    throw new ServerAuthError(
      "No se pudo leer el proveedor actualizado.",
      500,
      "ai/provider-read-failed"
    );
  }
  return toMaskedAiProvider(updated);
}

export async function deleteAiProvider(providerId: string): Promise<void> {
  const db = getAdminDb();
  const docRef = db.collection(AI_PROVIDERS_COLLECTION).doc(providerId);
  const snap = await docRef.get();
  if (!snap.exists) {
    throw new ServerAuthError(
      "El proveedor solicitado no existe.",
      404,
      "ai/provider-not-found"
    );
  }
  await docRef.delete();
}

export async function runProviderConnectionTest(
  providerId: string
): Promise<MaskedAiProvider> {
  const current = await getAiProviderById(providerId);
  if (!current) {
    throw new ServerAuthError(
      "El proveedor solicitado no existe.",
      404,
      "ai/provider-not-found"
    );
  }

  const now = new Date().toISOString();
  const result = await testProviderConnection({
    type: current.type,
    apiKey: current.apiKey,
    baseUrl: current.baseUrl,
  });

  const docRef = getAdminDb().collection(AI_PROVIDERS_COLLECTION).doc(providerId);
  await docRef.update({
    connectionStatus: result.status,
    lastCheckedAt: now,
    updatedAt: now,
    ...(result.error ? { lastError: result.error } : { lastError: FieldValue.delete() }),
  });

  const updated = await getAiProviderById(providerId);
  return toMaskedAiProvider(updated!);
}

export async function syncProviderModels(
  providerId: string
): Promise<MaskedAiProvider> {
  const current = await getAiProviderById(providerId);
  if (!current) {
    throw new ServerAuthError(
      "El proveedor solicitado no existe.",
      404,
      "ai/provider-not-found"
    );
  }

  if (!current.apiKey?.trim()) {
    throw new ServerAuthError(
      "Configurá una API Key antes de sincronizar modelos.",
      400,
      "ai/missing-api-key"
    );
  }

  const now = new Date().toISOString();
  const docRef = getAdminDb().collection(AI_PROVIDERS_COLLECTION).doc(providerId);

  try {
    const discovered = await discoverProviderModels({
      type: current.type,
      apiKey: current.apiKey,
      baseUrl: current.baseUrl,
    });

    const existingEnabled = new Map(
      current.models.map((m) => [m.id, m.isEnabled])
    );

    const mergedModels: AiProviderModel[] = discovered.map((m) => ({
      id: m.id,
      label: m.label,
      isEnabled: existingEnabled.get(m.id) ?? false,
    }));

    await docRef.update({
      models: mergedModels,
      modelsSyncedAt: now,
      connectionStatus: "connected",
      lastCheckedAt: now,
      lastError: FieldValue.delete(),
      updatedAt: now,
    });

    const updated = await getAiProviderById(providerId);
    return toMaskedAiProvider(updated!);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "No se pudieron sincronizar los modelos.";
    await docRef.update({
      connectionStatus: "error",
      lastCheckedAt: now,
      lastError: message,
      updatedAt: now,
    });
    throw new ServerAuthError(message, 502, "ai/sync-models-failed");
  }
}

export async function getAvailableModelsForUser(): Promise<AvailableAiModel[]> {
  const providers = await readAllProviderRecords();
  const available: AvailableAiModel[] = [];

  for (const provider of providers) {
    if (!provider.isActive || !provider.apiKey?.trim()) continue;
    for (const model of provider.models) {
      if (!model.isEnabled) continue;
      available.push({
        id: model.id,
        label: model.label,
        providerId: provider.id,
        providerName: provider.name,
        providerType: provider.type,
        provider: toLegacyProvider(provider.type),
      });
    }
  }

  return available;
}

function instantiateLanguageModel(
  provider: AiProviderRecord,
  modelId: string
): LanguageModel {
  const apiKey = provider.apiKey?.trim();
  if (!apiKey) {
    throw new ServerAuthError(
      `El proveedor ${provider.name} no tiene una API Key configurada.`,
      400,
      "ai/missing-api-key"
    );
  }

  if (provider.type === "openai") {
    const baseUrl = provider.baseUrl?.trim();
    return createOpenAI({
      apiKey,
      ...(baseUrl ? { baseURL: baseUrl } : {}),
    })(modelId);
  }

  if (
    provider.type === "openrouter" ||
    provider.type === "opencode" ||
    provider.type === "custom"
  ) {
    const baseURL = resolveEffectiveBaseUrl(provider.type, provider.baseUrl);
    if (!baseURL) {
      throw new ServerAuthError(
        `El proveedor ${provider.name} no tiene URL base configurada.`,
        400,
        "ai/missing-base-url"
      );
    }
    return createOpenAI({ apiKey, baseURL }).chat(modelId);
  }

  if (provider.type === "anthropic") {
    return createAnthropic({ apiKey })(modelId);
  }

  return createGoogleGenerativeAI({ apiKey })(modelId);
}

export async function resolveLanguageModel(
  modelId: string,
  providerId?: string
): Promise<{
  modelInstance: LanguageModel;
  provider: AiProviderRecord;
  model: AiProviderModel;
}> {
  if (providerId) {
    const provider = await getAiProviderById(providerId);
    if (!provider || !provider.isActive) {
      throw new ServerAuthError(
        "El proveedor seleccionado no está disponible.",
        400,
        "ai/provider-unavailable"
      );
    }

    const model = provider.models.find((m) => m.id === modelId && m.isEnabled);
    if (!model) {
      throw new ServerAuthError(
        "El modelo seleccionado no está habilitado para este proveedor.",
        400,
        "ai/model-disabled"
      );
    }

    return {
      modelInstance: instantiateLanguageModel(provider, model.id),
      provider,
      model,
    };
  }

  const providers = await readAllProviderRecords();
  for (const provider of providers) {
    if (!provider.isActive || !provider.apiKey?.trim()) continue;
    const model = provider.models.find((m) => m.id === modelId && m.isEnabled);
    if (model) {
      return {
        modelInstance: instantiateLanguageModel(provider, model.id),
        provider,
        model,
      };
    }
  }

  throw new ServerAuthError(
    "El modelo seleccionado no está habilitado o no tiene API Key configurada.",
    400,
    "ai/model-disabled"
  );
}

// Legacy functions preserved for compatibility with /api/admin/ai-settings
export async function readAiProvidersSettings(): Promise<AiProvidersSettingsDoc> {
  const snap = await getAdminDb()
    .collection(AI_SETTINGS_DOC_PATH[0])
    .doc(AI_SETTINGS_DOC_PATH[1])
    .get();

  const data = snap.exists
    ? (snap.data() as Partial<AiProvidersSettingsDoc>)
    : undefined;

  const enabledModels =
    Array.isArray(data?.enabledModels) && data.enabledModels.length > 0
      ? data.enabledModels
      : DEFAULT_AI_MODELS;

  return {
    openaiApiKey:
      typeof data?.openaiApiKey === "string" ? data.openaiApiKey : undefined,
    anthropicApiKey:
      typeof data?.anthropicApiKey === "string"
        ? data.anthropicApiKey
        : undefined,
    geminiApiKey:
      typeof data?.geminiApiKey === "string" ? data.geminiApiKey : undefined,
    enabledModels,
    updatedAt: typeof data?.updatedAt === "string" ? data.updatedAt : "",
  };
}

export function resolveEffectiveApiKey(
  provider: AiProvider,
  doc: AiProvidersSettingsDoc
): string | undefined {
  if (provider === "openai") {
    return doc.openaiApiKey?.trim() || process.env.OPENAI_API_KEY?.trim() || undefined;
  }
  if (provider === "anthropic") {
    return (
      doc.anthropicApiKey?.trim() ||
      process.env.ANTHROPIC_API_KEY?.trim() ||
      undefined
    );
  }
  return (
    doc.geminiApiKey?.trim() ||
    process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim() ||
    process.env.GEMINI_API_KEY?.trim() ||
    undefined
  );
}

export function toMaskedAiSettingsResponse(
  doc: AiProvidersSettingsDoc
): MaskedAiSettingsResponse {
  const openaiKey = resolveEffectiveApiKey("openai", doc);
  const anthropicKey = resolveEffectiveApiKey("anthropic", doc);
  const geminiKey = resolveEffectiveApiKey("gemini", doc);

  return {
    ok: true,
    configuredProviders: {
      openai: {
        configured: Boolean(openaiKey),
        maskedKey: maskApiKey(openaiKey),
      },
      anthropic: {
        configured: Boolean(anthropicKey),
        maskedKey: maskApiKey(anthropicKey),
      },
      gemini: {
        configured: Boolean(geminiKey),
        maskedKey: maskApiKey(geminiKey),
      },
    },
    enabledModels: doc.enabledModels,
    updatedAt: doc.updatedAt,
  };
}

export async function getMaskedAiSettings(): Promise<MaskedAiSettingsResponse> {
  const doc = await readAiProvidersSettings();
  return toMaskedAiSettingsResponse(doc);
}

export async function updateAiProvidersSettings(
  input: AiSettingsUpdateInput
): Promise<MaskedAiSettingsResponse> {
  const current = await readAiProvidersSettings();

  const resolveNextKey = (
    existingKey: string | undefined,
    incomingKey: string | undefined,
    clearFlag: boolean | undefined
  ): string | undefined => {
    if (clearFlag) return undefined;
    if (!isMaskedOrEmpty(incomingKey)) return incomingKey!.trim();
    return existingKey;
  };

  const nextOpenai = resolveNextKey(
    current.openaiApiKey,
    input.openaiApiKey,
    input.clearOpenaiApiKey
  );
  const nextAnthropic = resolveNextKey(
    current.anthropicApiKey,
    input.anthropicApiKey,
    input.clearAnthropicApiKey
  );
  const nextGemini = resolveNextKey(
    current.geminiApiKey,
    input.geminiApiKey,
    input.clearGeminiApiKey
  );

  const nextDoc: AiProvidersSettingsDoc = {
    ...(nextOpenai ? { openaiApiKey: nextOpenai } : {}),
    ...(nextAnthropic ? { anthropicApiKey: nextAnthropic } : {}),
    ...(nextGemini ? { geminiApiKey: nextGemini } : {}),
    enabledModels: input.enabledModels ?? current.enabledModels,
    updatedAt: new Date().toISOString(),
  };

  await getAdminDb()
    .collection(AI_SETTINGS_DOC_PATH[0])
    .doc(AI_SETTINGS_DOC_PATH[1])
    .set(nextDoc);

  return toMaskedAiSettingsResponse(nextDoc);
}
