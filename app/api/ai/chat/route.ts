import { streamText } from "ai";
import { NextResponse } from "next/server";
import { resolveLanguageModel } from "@/lib/ai/providers";
import { loadBrandSystemPrompt } from "@/lib/ai/system-prompt";
import { estimateTokensFromChars, recordAiUsageLog } from "@/lib/ai/usage";
import { getAdminDb } from "@/lib/firebase-admin";
import { aiChatRequestSchema } from "@/lib/schemas/ai";
import { handleServerAuthError, requireClientAccess } from "@/lib/server-auth";
import type { ChatMessageRecord, ChatSessionRecord } from "@/types/ai";
import type { UserProfileRecord } from "@/types/auth";

function buildSessionTitle(message: string): string {
  const singleLine = message.replace(/\s+/g, " ").trim();
  if (singleLine.length <= 60) return singleLine;
  return `${singleLine.slice(0, 57).trimEnd()}...`;
}

export async function POST(request: Request) {
  try {
    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return NextResponse.json(
        { ok: false, error: "El cuerpo de la solicitud debe ser JSON válido." },
        { status: 400 }
      );
    }

    const parsed = aiChatRequestSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error:
            parsed.error.issues[0]?.message ??
            "Datos inválidos para el chat.",
        },
        { status: 400 }
      );
    }

    const {
      clientId: rawClientId,
      sessionId,
      providerId,
      modelId,
      message,
    } = parsed.data;
    const { user, clientId } = await requireClientAccess(request, rawClientId, {
      moduleKey: "chats",
      action: "edit",
    });

    const db = getAdminDb();
    let activeSessionId = sessionId;
    const historyMessages: Array<{
      role: "user" | "assistant";
      content: string;
    }> = [];

    if (activeSessionId) {
      const sessionRef = db.collection("chatSessions").doc(activeSessionId);
      const sessionSnap = await sessionRef.get();

      if (!sessionSnap.exists) {
        return NextResponse.json(
          { ok: false, error: "La sesión de chat solicitada no existe." },
          { status: 404 }
        );
      }

      const sessionData = sessionSnap.data() as Partial<ChatSessionRecord>;
      if (sessionData.userId !== user.uid) {
        return NextResponse.json(
          {
            ok: false,
            error: "No tenés permiso para acceder a esta sesión de chat.",
          },
          { status: 403 }
        );
      }

      if (sessionData.clientId && sessionData.clientId !== clientId) {
        return NextResponse.json(
          {
            ok: false,
            error: "La sesión no corresponde a la marca seleccionada.",
          },
          { status: 400 }
        );
      }

      const prevSnap = await sessionRef
        .collection("messages")
        .orderBy("createdAt", "asc")
        .limitToLast(40)
        .get();

      for (const docSnap of prevSnap.docs) {
        const msg = docSnap.data() as Partial<ChatMessageRecord>;
        if (
          (msg.role === "user" || msg.role === "assistant") &&
          typeof msg.content === "string" &&
          msg.content.trim()
        ) {
          historyMessages.push({
            role: msg.role,
            content: msg.content,
          });
        }
      }
    }

    const [{ modelInstance, provider, model }, systemPrompt, userDocSnap] =
      await Promise.all([
        resolveLanguageModel(modelId, providerId),
        loadBrandSystemPrompt(clientId),
        db.collection("users").doc(user.uid).get(),
      ]);

    const userProfile = userDocSnap.exists
      ? (userDocSnap.data() as Partial<UserProfileRecord>)
      : undefined;
    const userName =
      typeof userProfile?.name === "string" && userProfile.name.trim()
        ? userProfile.name.trim()
        : user.email.split("@")[0] || user.uid;

    const now = new Date().toISOString();
    if (!activeSessionId) {
      const newSessionRef = db.collection("chatSessions").doc();
      activeSessionId = newSessionRef.id;
      const newSession: ChatSessionRecord = {
        userId: user.uid,
        clientId,
        title: buildSessionTitle(message),
        createdAt: now,
        updatedAt: now,
      };
      await newSessionRef.set(newSession);
    }

    const resolvedSessionId = activeSessionId;
    const sessionRef = db.collection("chatSessions").doc(resolvedSessionId);
    const userMsg: ChatMessageRecord = {
      role: "user",
      content: message,
      model: model.id,
      provider: provider.type,
      providerId: provider.id,
      createdAt: now,
    };
    await sessionRef.collection("messages").add(userMsg);

    const promptCharsCount =
      systemPrompt.length +
      historyMessages.reduce((acc, m) => acc + m.content.length, 0) +
      message.length;

    const result = streamText({
      model: modelInstance,
      system: systemPrompt,
      messages: [
        ...historyMessages,
        {
          role: "user",
          content: message,
        },
      ],
      onFinish: async ({ text, usage }) => {
        const finishedAt = new Date().toISOString();
        const cleanText = text.trim();
        if (cleanText) {
          const assistantMsg: ChatMessageRecord = {
            role: "assistant",
            content: cleanText,
            model: model.id,
            provider: provider.type,
            providerId: provider.id,
            createdAt: finishedAt,
          };
          await sessionRef.collection("messages").add(assistantMsg);
        }
        await sessionRef.update({ updatedAt: finishedAt });

        const hasRealUsage =
          typeof usage?.inputTokens === "number" &&
          typeof usage?.outputTokens === "number";

        const promptTokens = hasRealUsage
          ? (usage.inputTokens ?? 0)
          : estimateTokensFromChars(promptCharsCount);
        const completionTokens = hasRealUsage
          ? (usage.outputTokens ?? 0)
          : estimateTokensFromChars(cleanText.length);
        const totalTokens = hasRealUsage
          ? (usage.totalTokens ?? promptTokens + completionTokens)
          : promptTokens + completionTokens;

        await recordAiUsageLog({
          userId: user.uid,
          userEmail: user.email,
          userName,
          userRole: user.role,
          clientId,
          sessionId: resolvedSessionId,
          providerId: provider.id,
          providerName: provider.name,
          providerType: provider.type,
          modelId: model.id,
          promptTokens,
          completionTokens,
          totalTokens,
          isEstimated: !hasRealUsage,
        });
      },
    });

    return result.toTextStreamResponse({
      headers: {
        "X-Chat-Session-Id": resolvedSessionId,
      },
    });
  } catch (error) {
    return handleServerAuthError(error);
  }
}
