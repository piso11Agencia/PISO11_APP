"use client";

import {
  collection,
  onSnapshot,
  orderBy,
  query,
  where,
} from "firebase/firestore";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { AI_CHAT_COPY } from "@/constants/ai";
import { getFirebaseAuth, getFirebaseDb } from "@/lib/firebase/client";
import { aiChatRequestSchema } from "@/lib/schemas/ai";
import type {
  AiApiError,
  AiModelsGetResponse,
  AvailableAiModel,
  ChatMessageItem,
  ChatSessionItem,
} from "@/types/ai";

async function getIdTokenOrThrow(): Promise<string> {
  const user = getFirebaseAuth().currentUser;
  if (!user) {
    throw new Error(AI_CHAT_COPY.unauthenticated);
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

async function fetchAvailableModels(): Promise<AvailableAiModel[]> {
  const token = await getIdTokenOrThrow();
  const response = await fetch("/api/ai/models", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!response.ok) {
    throw new Error(
      await readApiError(response, AI_CHAT_COPY.loadModelsError)
    );
  }
  const payload = (await response.json()) as AiModelsGetResponse;
  return payload.models;
}

export function useBrandChat(clientId: string) {
  const [models, setModels] = useState<AvailableAiModel[]>([]);
  const [modelsLoading, setModelsLoading] = useState(true);
  const [selectedModelId, setSelectedModelId] = useState("");

  const [sessions, setSessions] = useState<ChatSessionItem[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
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
    fetchAvailableModels()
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
            err instanceof Error ? err.message : AI_CHAT_COPY.loadModelsError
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
    const uid = getFirebaseAuth().currentUser?.uid;
    if (!uid || !clientId) return;

    const db = getFirebaseDb();
    const sessionsQuery = query(
      collection(db, "chatSessions"),
      where("userId", "==", uid),
      where("clientId", "==", clientId)
    );

    const unsub = onSnapshot(
      sessionsQuery,
      (snap) => {
        const list = snap.docs
          .map(
            (docSnap) =>
              ({
                id: docSnap.id,
                ...docSnap.data(),
              }) as ChatSessionItem
          )
          .sort((a, b) =>
            a.updatedAt < b.updatedAt ? 1 : a.updatedAt > b.updatedAt ? -1 : 0
          );
        setSessions(list);
      },
      (err) => {
        setError(err.message || "No se pudieron cargar tus sesiones.");
      }
    );

    return () => unsub();
  }, [clientId]);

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

  const selectSession = (sessionId: string) => {
    if (streaming) return;
    setError(null);
    setMessages([]);
    setActiveSessionId(sessionId);
  };

  const startNewSession = () => {
    if (streaming) return;
    setError(null);
    setMessages([]);
    setActiveSessionId(null);
  };

  const sendMessage = async (event?: FormEvent) => {
    event?.preventDefault();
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
      setError(parsed.error.issues[0]?.message ?? AI_CHAT_COPY.chatError);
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
          await readApiError(response, AI_CHAT_COPY.chatError)
        );
      }

      const returnedSessionId = response.headers.get("X-Chat-Session-Id");
      if (returnedSessionId && returnedSessionId !== activeSessionId) {
        setActiveSessionId(returnedSessionId);
      }

      if (!response.body) {
        throw new Error("El servidor no devolvió un flujo de respuesta.");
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
          err instanceof Error ? err.message : AI_CHAT_COPY.chatError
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
    sessions,
    activeSessionId,
    messages: activeSessionId ? messages : [],
    input,
    setInput,
    streaming,
    streamingContent,
    pendingUserMessage,
    error,
    selectSession,
    startNewSession,
    sendMessage,
  };
}
