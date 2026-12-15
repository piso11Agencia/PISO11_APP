"use client";

import { useCallback, useEffect, useState } from "react";
import { AI_SETTINGS_COPY } from "@/constants/ai";
import { getFirebaseAuth } from "@/lib/firebase/client";
import type {
  CreateAiProviderInput,
  UpdateAiProviderInput,
} from "@/lib/schemas/ai";
import type {
  AiApiError,
  AiProviderMutationResponse,
  AiProvidersListResponse,
  MaskedAiProvider,
} from "@/types/ai";

export type ProviderBusyAction =
  | "testing"
  | "syncing"
  | "saving"
  | "deleting";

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
    // Ignore non-JSON payloads
  }
  return fallback;
}

async function fetchProvidersList(): Promise<MaskedAiProvider[]> {
  const token = await getIdTokenOrThrow();
  const response = await fetch("/api/admin/ai-providers", {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) {
    throw new Error(await readApiError(response, AI_SETTINGS_COPY.loadError));
  }
  const data = (await response.json()) as AiProvidersListResponse;
  return data.providers;
}

export function useAiProviders() {
  const [providers, setProviders] = useState<MaskedAiProvider[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [busyByProvider, setBusyByProvider] = useState<
    Record<string, ProviderBusyAction | undefined>
  >({});

  const setProviderBusy = (
    providerId: string,
    action: ProviderBusyAction | undefined
  ) => {
    setBusyByProvider((prev) => ({
      ...prev,
      [providerId]: action,
    }));
  };

  const replaceProvider = useCallback((updated: MaskedAiProvider) => {
    setProviders((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
  }, []);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const loaded = await fetchProvidersList();
      setProviders(loaded);
    } catch (err) {
      setError(err instanceof Error ? err.message : AI_SETTINGS_COPY.loadError);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchProvidersList()
      .then((loaded) => {
        if (!cancelled) {
          setProviders(loaded);
          setError(null);
        }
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
  }, []);

  const createProvider = async (
    input: CreateAiProviderInput
  ): Promise<MaskedAiProvider> => {
    setError(null);
    setSuccessMessage(null);
    const token = await getIdTokenOrThrow();
    const response = await fetch("/api/admin/ai-providers", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(input),
    });
    if (!response.ok) {
      throw new Error(
        await readApiError(response, AI_SETTINGS_COPY.saveError)
      );
    }
    const data = (await response.json()) as AiProviderMutationResponse;
    setProviders((prev) => [data.provider, ...prev]);
    setSuccessMessage(`Proveedor «${data.provider.name}» agregado.`);
    return data.provider;
  };

  const updateProvider = async (
    providerId: string,
    input: UpdateAiProviderInput,
    successText?: string
  ): Promise<MaskedAiProvider> => {
    setError(null);
    setSuccessMessage(null);
    setProviderBusy(providerId, "saving");
    try {
      const token = await getIdTokenOrThrow();
      const response = await fetch(`/api/admin/ai-providers/${providerId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(input),
      });
      if (!response.ok) {
        throw new Error(
          await readApiError(response, AI_SETTINGS_COPY.saveError)
        );
      }
      const data = (await response.json()) as AiProviderMutationResponse;
      replaceProvider(data.provider);
      if (successText) {
        setSuccessMessage(successText);
      }
      return data.provider;
    } catch (err) {
      const msg = err instanceof Error ? err.message : AI_SETTINGS_COPY.saveError;
      setError(msg);
      throw err;
    } finally {
      setProviderBusy(providerId, undefined);
    }
  };

  const deleteProvider = async (providerId: string): Promise<void> => {
    setError(null);
    setSuccessMessage(null);
    setProviderBusy(providerId, "deleting");
    try {
      const token = await getIdTokenOrThrow();
      const response = await fetch(`/api/admin/ai-providers/${providerId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) {
        throw new Error(
          await readApiError(response, "No se pudo eliminar el proveedor.")
        );
      }
      setProviders((prev) => prev.filter((item) => item.id !== providerId));
      setSuccessMessage("Proveedor eliminado correctamente.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo eliminar el proveedor."
      );
    } finally {
      setProviderBusy(providerId, undefined);
    }
  };

  const testConnection = async (providerId: string): Promise<void> => {
    setError(null);
    setSuccessMessage(null);
    setProviderBusy(providerId, "testing");
    try {
      const token = await getIdTokenOrThrow();
      const response = await fetch(
        `/api/admin/ai-providers/${providerId}/test`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (!response.ok) {
        throw new Error(
          await readApiError(response, "No se pudo probar la conexión.")
        );
      }
      const data = (await response.json()) as AiProviderMutationResponse;
      replaceProvider(data.provider);
      if (data.provider.connectionStatus === "connected") {
        setSuccessMessage(`Conexión exitosa con «${data.provider.name}».`);
      } else {
        setError(
          data.provider.lastError ||
            `Error de conexión con «${data.provider.name}».`
        );
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo probar la conexión."
      );
    } finally {
      setProviderBusy(providerId, undefined);
    }
  };

  const syncModels = async (providerId: string): Promise<void> => {
    setError(null);
    setSuccessMessage(null);
    setProviderBusy(providerId, "syncing");
    try {
      const token = await getIdTokenOrThrow();
      const response = await fetch(
        `/api/admin/ai-providers/${providerId}/sync-models`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (!response.ok) {
        throw new Error(
          await readApiError(response, "No se pudieron sincronizar los modelos.")
        );
      }
      const data = (await response.json()) as AiProviderMutationResponse;
      replaceProvider(data.provider);
      setSuccessMessage(
        `Sincronizados ${data.provider.models.length} modelos de «${data.provider.name}».`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudieron sincronizar los modelos."
      );
    } finally {
      setProviderBusy(providerId, undefined);
    }
  };

  const toggleActive = async (provider: MaskedAiProvider): Promise<void> => {
    await updateProvider(
      provider.id,
      { isActive: !provider.isActive },
      `Proveedor «${provider.name}» ${!provider.isActive ? "activado" : "desactivado"}.`
    );
  };

  const revokeApiKey = async (provider: MaskedAiProvider): Promise<void> => {
    await updateProvider(
      provider.id,
      { clearApiKey: true },
      `API Key revocada para «${provider.name}».`
    );
  };

  const toggleModelEnabled = async (
    provider: MaskedAiProvider,
    modelId: string
  ): Promise<void> => {
    const nextEnabledIds = provider.models
      .filter((m) => (m.id === modelId ? !m.isEnabled : m.isEnabled))
      .map((m) => m.id);

    await updateProvider(provider.id, { enabledModelIds: nextEnabledIds });
  };

  return {
    providers,
    loading,
    error,
    successMessage,
    busyByProvider,
    reload,
    createProvider,
    updateProvider,
    deleteProvider,
    testConnection,
    syncModels,
    toggleActive,
    revokeApiKey,
    toggleModelEnabled,
  };
}
