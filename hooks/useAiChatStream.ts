"use client";

import {
  collection,
  onSnapshot,
  orderBy,
  query,
} from "firebase/firestore";
import { useEffect, useRef, useState } from "react";
import { getFirebaseAuth, getFirebaseDb } from "@/lib/firebase/client";
import { aiChatRequestSchema } from "@/lib/schemas/ai";
import type {
  AiApiError,
  AiModelsGetResponse,
  AvailableAiModel,
  ChatMessageItem,
} from "@/types/ai";

async function getIdTokenOrThrow(): Promise<string> {
  const user = getFirebaseAuth().currentUser;
  if (!user) {
    throw new Error("Sesión no autenticada.");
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

function toModelSelectionKey(model: AvailableAiModel): string {
  return `${model.providerId}::${model.id}`;
}

function resolveSelectedModel(
  models: AvailableAiModel[],
  selectedKey: string
): AvailableAiModel | undefined {
  return (
    models.find((m) => toModelSelectionKey(m) === selectedKey) ??
    models.find((m) => m.id === selectedKey)
  );
}

async function fetchModels(): Promise<AvailableAiModel[]> {
  const token = await getIdTokenOrThrow();
  const response = await fetch("/api/ai/models", {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) {
    throw new Error(
      await readApiError(response, "No se pudieron cargar los modelos de IA.")
    );
  }
  const payload = (await response.json()) as AiModelsGetResponse;
  return payload.models;
}

export function useAiChatStream(
  clientId: string,
  activeSessionId: string | null,
  onSessionCreated: (sessionId: string) => void
) {
  const [models, setModels] = useState<AvailableAiModel[]>([]);
  const [modelsLoading, setModelsLoading] = useState(true);
  const [selectedModelId, setSelectedModelId] = useState("");
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [streamingContent, setStreamingContent] = useState("");
  const [pendingUserMessage, setPendingUserMessage] = useState<string | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchModels()
      .then((loaded) => {
        if (cancelled) return;
        setModels(loaded);
        setSelectedModelId((prev) =>
          prev && resolveSelectedModel(loaded, prev)
            ? prev
            : loaded[0]
              ? toModelSelectionKey(loaded[0])
              : ""
        );
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "No se pudieron cargar los modelos de IA."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setModelsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!activeSessionId) return;

    const db = getFirebaseDb();
    const messagesQuery = query(
      collection(db, "chatSessions", activeSessionId, "messages"),
      orderBy("createdAt", "asc")
    );

    const unsub = onSnapshot(
      messagesQuery,
      (snap) => {
        const list = snap.docs.map(
          (docSnap) =>
            ({
              id: docSnap.id,
              ...docSnap.data(),
            }) as ChatMessageItem
        );
        setMessages(list);
      },
      (err) => {
        setError(err.message || "No se pudieron cargar los mensajes.");
      }
    );

    return () => unsub();
  }, [activeSessionId]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const sendMessage = async () => {
    if (streaming) return;
    setError(null);

    const matchedModel = resolveSelectedModel(models, selectedModelId);
    const parsed = aiChatRequestSchema.safeParse({
      clientId,
      sessionId: activeSessionId ?? undefined,
      providerId: matchedModel?.providerId,
      modelId: matchedModel?.id ?? selectedModelId,
      message: input,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Mensaje inválido.");
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;

    setStreaming(true);
    setStreamingContent("");
    setPendingUserMessage(parsed.data.message);
    setInput("");

    try {
      const token = await getIdTokenOrThrow();
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(parsed.data),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(
          await readApiError(response, "No se pudo completar la respuesta de IA.")
        );
      }

      const returnedSessionId = response.headers.get("X-Chat-Session-Id");
      if (returnedSessionId && returnedSessionId !== activeSessionId) {
        onSessionCreated(returnedSessionId);
      }

      if (!response.body) {
        throw new Error("El servidor no devolvió respuesta en streaming.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          accumulated += decoder.decode(value, { stream: true });
          setStreamingContent(accumulated);
        }
      }

      accumulated += decoder.decode();
      if (accumulated) {
        setStreamingContent(accumulated);
      }
    } catch (err) {
      if ((err as { name?: string })?.name !== "AbortError") {
        setError(
          err instanceof Error
            ? err.message
            : "No se pudo completar la respuesta de IA."
        );
      }
    } finally {
      abortRef.current = null;
      setStreaming(false);
      setStreamingContent("");
      setPendingUserMessage(null);
    }
  };

  return {
    models,
    modelsLoading,
    selectedModelId,
    setSelectedModelId,
    messages: activeSessionId ? messages : [],
    input,
    setInput,
    streaming,
    streamingContent,
    pendingUserMessage,
    error,
    sendMessage,
  };
}
