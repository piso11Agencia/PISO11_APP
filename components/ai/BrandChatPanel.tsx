"use client";

import { PlusIcon, SparklesIcon } from "@/components/brands/BrandWorkspaceIcons";
import { AI_CHAT_COPY } from "@/constants/ai";
import { useBrandChat } from "@/hooks/useBrandChat";
import type { BrandChatPanelProps } from "@/types/ai";

function formatShortDate(isoDate: string): string {
  if (!isoDate) return "";
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function BrandChatPanel({ clientId, clientName }: BrandChatPanelProps) {
  const {
    models,
    modelsLoading,
    selectedModelId,
    setSelectedModelId,
    sessions,
    activeSessionId,
    messages,
    input,
    setInput,
    streaming,
    streamingContent,
    pendingUserMessage,
    error,
    selectSession,
    startNewSession,
    sendMessage,
  } = useBrandChat(clientId);

  const showOptimisticUser =
    Boolean(pendingUserMessage) &&
    !messages.some(
      (m) => m.role === "user" && m.content === pendingUserMessage
    );

  return (
    <section className="grid overflow-hidden rounded-2xl border border-white/10 bg-[#101017] text-[#f4f4f8] lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="flex flex-col border-b border-white/10 bg-[#0b0b12] p-4 lg:border-b-0 lg:border-r">
        <button
          type="button"
          onClick={startNewSession}
          disabled={streaming}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#b8ff1f] px-3.5 py-2 text-sm font-bold text-[#0b0b12] transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <PlusIcon />
          {AI_CHAT_COPY.newChatButton.replace(/^\+\s*/, "")}
        </button>

        <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-[#b4b4c4]/75">
          {AI_CHAT_COPY.sessionsTitle}
        </p>

        <div className="mt-2 flex max-h-64 flex-col gap-1.5 overflow-y-auto lg:max-h-[460px]">
          {sessions.length ? (
            sessions.map((session) => {
              const isActive = session.id === activeSessionId;
              return (
                <button
                  key={session.id}
                  type="button"
                  onClick={() => selectSession(session.id)}
                  disabled={streaming}
                  className={
                    isActive
                      ? "rounded-lg border border-[#b8ff1f]/40 bg-[#b8ff1f]/12 px-3 py-2 text-left text-[#f4f4f8]"
                      : "rounded-lg border border-transparent bg-transparent px-3 py-2 text-left text-[#b4b4c4] transition hover:bg-white/5 hover:text-[#f4f4f8]"
                  }
                >
                  <p className="truncate text-sm font-medium">{session.title}</p>
                  <p className="mt-0.5 text-[11px] text-[#b4b4c4]/70">
                    {formatShortDate(session.updatedAt)}
                  </p>
                </button>
              );
            })
          ) : (
            <p className="py-2 text-xs text-[#b4b4c4]/70">
              {AI_CHAT_COPY.emptySessions}
            </p>
          )}
        </div>
      </aside>

      <div className="flex min-h-[520px] flex-col">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-3.5">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#b8ff1f]">
              <SparklesIcon className="h-3.5 w-3.5" />
              {AI_CHAT_COPY.eyebrow}
            </p>
            <h2 className="text-base font-bold tracking-tight text-[#f4f4f8]">
              {clientName || AI_CHAT_COPY.defaultBrandName}
            </h2>
          </div>

          <label className="flex items-center gap-2 text-xs font-medium text-[#b4b4c4]">
            <span>{AI_CHAT_COPY.modelLabel}</span>
            <select
              value={selectedModelId}
              onChange={(e) => setSelectedModelId(e.target.value)}
              disabled={modelsLoading || streaming || models.length === 0}
              className="rounded-lg border border-white/15 bg-[#14141d] px-2.5 py-1.5 text-sm text-[#f4f4f8] focus:border-[#b8ff1f] focus:outline-none disabled:bg-[#0b0b12] disabled:text-[#b4b4c4]/60"
            >
              {models.length ? (
                models.map((model) => {
                  const optionValue = `${model.providerId}::${model.id}`;
                  return (
                    <option
                      key={optionValue}
                      value={optionValue}
                      className="bg-[#101017] text-[#f4f4f8]"
                    >
                      [{model.providerName}] {model.label}
                    </option>
                  );
                })
              ) : (
                <option value="" className="bg-[#101017] text-[#f4f4f8]">
                  Sin modelos disponibles
                </option>
              )}
            </select>
          </label>
        </header>

        <div className="flex-1 space-y-3 overflow-y-auto bg-[#07070b]/60 p-5">
          {!modelsLoading && models.length === 0 && (
            <div className="rounded-xl border border-[#f2c35b]/35 bg-[#3b2d08] px-4 py-3 text-sm text-[#f2c35b]">
              {AI_CHAT_COPY.noModelsAvailable}
            </div>
          )}

          {messages.length === 0 && !showOptimisticUser && !streaming && (
            <p className="py-8 text-center text-sm text-[#b4b4c4]/75">
              {AI_CHAT_COPY.emptyMessages}
            </p>
          )}

          {messages.map((msg) => (
            <div
              key={msg.id}
              className={
                msg.role === "user"
                  ? "ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-[#b8ff1f] px-4 py-2.5 text-sm font-medium text-[#0b0b12]"
                  : "mr-auto max-w-[85%] rounded-2xl rounded-bl-sm border border-white/10 bg-[#14141d] px-4 py-2.5 text-sm text-[#f4f4f8]"
              }
            >
              <div className="whitespace-pre-wrap leading-relaxed">
                {msg.content}
              </div>
            </div>
          ))}

          {showOptimisticUser && pendingUserMessage && (
            <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-[#b8ff1f] px-4 py-2.5 text-sm font-medium text-[#0b0b12]">
              <div className="whitespace-pre-wrap leading-relaxed">
                {pendingUserMessage}
              </div>
            </div>
          )}

          {streaming && (
            <div className="mr-auto max-w-[85%] rounded-2xl rounded-bl-sm border border-white/10 bg-[#14141d] px-4 py-2.5 text-sm text-[#f4f4f8]">
              {streamingContent ? (
                <div className="whitespace-pre-wrap leading-relaxed">
                  {streamingContent}
                </div>
              ) : (
                <span className="text-[#b4b4c4]">
                  {AI_CHAT_COPY.streamingLabel}
                </span>
              )}
            </div>
          )}
        </div>

        {error && (
          <div
            role="alert"
            className="mx-5 mt-3 rounded-xl border border-[#ff8fae]/30 bg-[#441526] px-3.5 py-2 text-xs text-[#ff8fae]"
          >
            {error}
          </div>
        )}

        <form
          onSubmit={sendMessage}
          className="flex items-end gap-2 border-t border-white/10 bg-[#101017] p-4"
        >
          <textarea
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void sendMessage();
              }
            }}
            placeholder={AI_CHAT_COPY.composerPlaceholder}
            disabled={streaming || models.length === 0}
            className="min-h-[44px] flex-1 resize-none rounded-xl border border-white/15 bg-[#0b0b12] px-3.5 py-2 text-sm text-[#f4f4f8] placeholder:text-[#b4b4c4]/45 focus:border-[#b8ff1f] focus:outline-none focus:ring-2 focus:ring-[#b8ff1f]/20 disabled:cursor-not-allowed disabled:bg-[#14141d]"
          />
          <button
            type="submit"
            disabled={streaming || models.length === 0 || !input.trim()}
            className="rounded-xl bg-[#b8ff1f] px-4 py-2.5 text-sm font-bold text-[#0b0b12] transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {streaming ? AI_CHAT_COPY.sendingButton : AI_CHAT_COPY.sendButton}
          </button>
        </form>
      </div>
    </section>
  );
}
