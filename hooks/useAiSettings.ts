"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { AI_SETTINGS_COPY } from "@/constants/ai";
import { getFirebaseAuth } from "@/lib/firebase/client";
import { aiSettingsUpdateSchema } from "@/lib/schemas/ai";
import type {
  AiApiError,
  AiModelConfig,
  AiProvider,
  MaskedAiSettingsResponse,
  MaskedProviderStatus,
} from "@/types/ai";

const INITIAL_PROVIDERS: Record<AiProvider, MaskedProviderStatus> = {
  openai: { configured: false, maskedKey: null },
  anthropic: { configured: false, maskedKey: null },
  gemini: { configured: false, maskedKey: null },
};

async function getIdTokenOrThrow(): Promise<string> {
  const user = getFirebaseAuth().currentUser;
  if (!user) {
    throw new Error(AI_SETTINGS_COPY.unauthenticated);
  }
  return user.getIdToken();
}

async function readApiError(
  response: Response,
  fallback: string
): Promise<string> {
  try {
    const body = (await response.json()) as AiApiError;
    if (typeof body?.error === "string" && body.error.trim()) {
      return body.error;
    }
  } catch {
    // Ignorar respuestas no JSON
  }
  return fallback;
}

async function fetchMaskedAiSettings(): Promise<MaskedAiSettingsResponse> {
  const token = await getIdTokenOrThrow();
  const response = await fetch("/api/admin/ai-settings", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!response.ok) {
    throw new Error(await readApiError(response, AI_SETTINGS_COPY.loadError));
  }
  return (await response.json()) as MaskedAiSettingsResponse;
}

export function useAiSettings(
  onSaved?: (settings: MaskedAiSettingsResponse) => void
) {
  const [configuredProviders, setConfiguredProviders] =
    useState<Record<AiProvider, MaskedProviderStatus>>(INITIAL_PROVIDERS);
  const [enabledModels, setEnabledModels] = useState<AiModelConfig[]>([]);
  const [updatedAt, setUpdatedAt] = useState("");

  const [keyInputs, setKeyInputs] = useState<Record<AiProvider, string>>({
    openai: "",
    anthropic: "",
    gemini: "",
  });
  const [clearFlags, setClearFlags] = useState<Record<AiProvider, boolean>>({
    openai: false,
    anthropic: false,
    gemini: false,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const onSavedRef = useRef(onSaved);
  useEffect(() => {
    onSavedRef.current = onSaved;
  }, [onSaved]);

  const applySettings = useCallback((payload: MaskedAiSettingsResponse) => {
    setConfiguredProviders(payload.configuredProviders);
    setEnabledModels(payload.enabledModels);
    setUpdatedAt(payload.updatedAt);
    setError(null);
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchMaskedAiSettings()
      .then((payload) => {
        if (!cancelled) applySettings(payload);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : AI_SETTINGS_COPY.loadError
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [applySettings]);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    setSuccessMessage(null);
    try {
      const payload = await fetchMaskedAiSettings();
      applySettings(payload);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : AI_SETTINGS_COPY.loadError
      );
    } finally {
      setLoading(false);
    }
  }, [applySettings]);

  const setProviderKey = (provider: AiProvider, value: string) => {
    setKeyInputs((prev) => ({ ...prev, [provider]: value }));
    if (value.trim()) {
      setClearFlags((prev) => ({ ...prev, [provider]: false }));
    }
  };

  const toggleClearProvider = (provider: AiProvider) => {
    setClearFlags((prev) => {
      const next = !prev[provider];
      if (next) {
        setKeyInputs((keys) => ({ ...keys, [provider]: "" }));
      }
      return { ...prev, [provider]: next };
    });
  };

  const toggleModel = (modelId: string) => {
    setEnabledModels((prev) =>
      prev.map((model) =>
        model.id === modelId
          ? { ...model, isEnabled: !model.isEnabled }
          : model
      )
    );
  };

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setSuccessMessage(null);

    const payloadCandidate = {
      openaiApiKey: keyInputs.openai.trim() || undefined,
      anthropicApiKey: keyInputs.anthropic.trim() || undefined,
      geminiApiKey: keyInputs.gemini.trim() || undefined,
      clearOpenaiApiKey: clearFlags.openai || undefined,
      clearAnthropicApiKey: clearFlags.anthropic || undefined,
      clearGeminiApiKey: clearFlags.gemini || undefined,
      enabledModels,
    };

    const parsed = aiSettingsUpdateSchema.safeParse(payloadCandidate);
    if (!parsed.success) {
      setError(
        parsed.error.issues[0]?.message ?? AI_SETTINGS_COPY.saveError
      );
      return;
    }

    setSaving(true);
    try {
      const token = await getIdTokenOrThrow();
      const response = await fetch("/api/admin/ai-settings", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(parsed.data),
      });

      if (!response.ok) {
        throw new Error(
          await readApiError(response, AI_SETTINGS_COPY.saveError)
        );
      }

      const updated = (await response.json()) as MaskedAiSettingsResponse;
      applySettings(updated);
      setKeyInputs({ openai: "", anthropic: "", gemini: "" });
      setClearFlags({ openai: false, anthropic: false, gemini: false });
      setSuccessMessage(AI_SETTINGS_COPY.saveSuccess);
      onSavedRef.current?.(updated);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : AI_SETTINGS_COPY.saveError
      );
    } finally {
      setSaving(false);
    }
  };

  return {
    configuredProviders,
    enabledModels,
    updatedAt,
    keyInputs,
    clearFlags,
    loading,
    saving,
    error,
    successMessage,
    reload,
    setProviderKey,
    toggleClearProvider,
    toggleModel,
    handleSave,
  };
}
