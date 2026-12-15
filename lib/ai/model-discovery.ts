import type { AiConnectionStatus, AiProviderType } from "@/types/ai";

export const DEFAULT_PROVIDER_BASE_URLS: Partial<Record<AiProviderType, string>> = {
  openai: "https://api.openai.com/v1",
  openrouter: "https://openrouter.ai/api/v1",
  opencode: "https://opencode.ai/zen/v1",
  anthropic: "https://api.anthropic.com/v1",
  gemini: "https://generativelanguage.googleapis.com/v1beta",
};

const DISCOVERY_TIMEOUT_MS = 10_000;

export interface DiscoveredModel {
  id: string;
  label: string;
}

export interface ProviderConnectionTestResult {
  ok: boolean;
  status: AiConnectionStatus;
  error?: string;
  modelsCount?: number;
}

export function resolveEffectiveBaseUrl(
  type: AiProviderType,
  baseUrl?: string
): string {
  const candidate = baseUrl?.trim() || DEFAULT_PROVIDER_BASE_URLS[type] || "";
  return candidate.replace(/\/+$/, "");
}

function extractSafeErrorMessage(err: unknown): string {
  if (err instanceof Error) {
    if (err.name === "TimeoutError" || err.name === "AbortError") {
      return "Tiempo de espera agotado al conectar con el proveedor (10s).";
    }
    return err.message;
  }
  return "Error desconocido al consultar el proveedor.";
}

async function parseErrorResponse(res: Response): Promise<string> {
  if (res.status === 401 || res.status === 403) {
    return `API Key inválida o sin permisos (HTTP ${res.status}).`;
  }

  try {
    const json = (await res.json()) as {
      error?: { message?: string } | string;
      message?: string;
    };
    if (typeof json.error === "string" && json.error.trim()) {
      return `HTTP ${res.status}: ${json.error.trim()}`;
    }
    if (
      json.error &&
      typeof json.error === "object" &&
      typeof json.error.message === "string" &&
      json.error.message.trim()
    ) {
      return `HTTP ${res.status}: ${json.error.message.trim()}`;
    }
    if (typeof json.message === "string" && json.message.trim()) {
      return `HTTP ${res.status}: ${json.message.trim()}`;
    }
  } catch {
    // Ignore non-JSON error body
  }

  return `El proveedor respondió con error HTTP ${res.status}.`;
}

function dedupeAndSortModels(items: DiscoveredModel[]): DiscoveredModel[] {
  const seen = new Map<string, DiscoveredModel>();
  for (const item of items) {
    const id = item.id.trim();
    if (!id || seen.has(id)) continue;
    seen.set(id, { id, label: item.label.trim() || id });
  }
  return Array.from(seen.values()).sort((a, b) => a.id.localeCompare(b.id));
}

export async function discoverProviderModels(params: {
  type: AiProviderType;
  apiKey: string;
  baseUrl?: string;
}): Promise<DiscoveredModel[]> {
  const apiKey = params.apiKey.trim();
  if (!apiKey) {
    throw new Error("El proveedor no tiene una API Key configurada.");
  }

  const effectiveBaseUrl = resolveEffectiveBaseUrl(params.type, params.baseUrl);
  if (!effectiveBaseUrl) {
    throw new Error("Falta la URL base del proveedor.");
  }

  const signal = AbortSignal.timeout(DISCOVERY_TIMEOUT_MS);

  if (params.type === "anthropic") {
    const res = await fetch(`${effectiveBaseUrl}/models`, {
      method: "GET",
      headers: {
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      signal,
      cache: "no-store",
    });

    if (!res.ok) {
      throw new Error(await parseErrorResponse(res));
    }

    const payload = (await res.json()) as {
      data?: Array<{ id?: string; display_name?: string }>;
    };
    const rawList = Array.isArray(payload.data) ? payload.data : [];
    return dedupeAndSortModels(
      rawList
        .filter((m): m is { id: string; display_name?: string } => typeof m?.id === "string")
        .map((m) => ({
          id: m.id,
          label: m.display_name?.trim() || m.id,
        }))
    );
  }

  if (params.type === "gemini") {
    const res = await fetch(
      `${effectiveBaseUrl}/models?key=${encodeURIComponent(apiKey)}`,
      {
        method: "GET",
        signal,
        cache: "no-store",
      }
    );

    if (!res.ok) {
      throw new Error(await parseErrorResponse(res));
    }

    const payload = (await res.json()) as {
      models?: Array<{
        name?: string;
        displayName?: string;
        supportedGenerationMethods?: string[];
      }>;
    };
    const rawList = Array.isArray(payload.models) ? payload.models : [];
    return dedupeAndSortModels(
      rawList
        .filter((m) => {
          if (typeof m?.name !== "string") return false;
          if (!Array.isArray(m.supportedGenerationMethods)) return true;
          return m.supportedGenerationMethods.includes("generateContent");
        })
        .map((m) => {
          const cleanId = m.name!.replace(/^models\//, "");
          return {
            id: cleanId,
            label: m.displayName?.trim() || cleanId,
          };
        })
    );
  }

  // OpenAI / OpenRouter / OpenCode / Custom OpenAI-Compatible
  const res = await fetch(`${effectiveBaseUrl}/models`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${apiKey}`,
    },
    signal,
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(await parseErrorResponse(res));
  }

  const payload = (await res.json()) as {
    data?: Array<{ id?: string; name?: string }>;
    models?: Array<{ id?: string; name?: string }>;
  };
  const rawList = Array.isArray(payload.data)
    ? payload.data
    : Array.isArray(payload.models)
      ? payload.models
      : [];

  return dedupeAndSortModels(
    rawList
      .filter((m): m is { id: string; name?: string } => typeof m?.id === "string")
      .map((m) => ({
        id: m.id,
        label: m.name?.trim() || m.id,
      }))
  );
}

export async function testProviderConnection(params: {
  type: AiProviderType;
  apiKey?: string;
  baseUrl?: string;
}): Promise<ProviderConnectionTestResult> {
  const cleanKey = params.apiKey?.trim() ?? "";
  if (!cleanKey) {
    return {
      ok: false,
      status: "unconfigured",
      error: "El proveedor no tiene una API Key configurada.",
    };
  }

  try {
    const models = await discoverProviderModels({
      type: params.type,
      apiKey: cleanKey,
      baseUrl: params.baseUrl,
    });
    return {
      ok: true,
      status: "connected",
      modelsCount: models.length,
    };
  } catch (err) {
    return {
      ok: false,
      status: "error",
      error: extractSafeErrorMessage(err),
    };
  }
}
