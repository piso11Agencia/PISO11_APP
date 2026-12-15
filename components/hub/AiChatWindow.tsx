"use client";

import { useState } from "react";
import { MarkdownMessage } from "@/components/hub/MarkdownMessage";
import { HUB_COPY } from "@/constants/hub";
import type { AiChatWindowProps } from "@/types/hub";

export function AiChatWindow({
  clientName,
  models,
  modelsLoading,
  selectedModelId,
  onSelectModel,
  messages,
  input,
  onInputChange,
  streaming,
  streamingContent,
  pendingUserMessage,
  error,
  onSendMessage,
}: AiChatWindowProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 1800);
    } catch {
      // Ignorar si clipboard no está disponible
    }
  };

  const showOptimisticUser =
    Boolean(pendingUserMessage) &&
    !messages.some(
      (m) => m.role === "user" && m.content === pendingUserMessage
    );

  return (
    <div className="flex min-h-[calc(100vh-110px)] flex-col bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-sky-700">
            Marca activa
          </p>
          <h1 className="text-base font-bold text-slate-900">{clientName}</h1>
        </div>

        <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
          <span>{HUB_COPY.modelLabel}</span>
          <select
            value={selectedModelId}
            onChange={(e) => onSelectModel(e.target.value)}
            disabled={modelsLoading || streaming || models.length === 0}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 focus:border-sky-600 focus:outline-none disabled:bg-slate-100"
          >
            {models.length ? (
              models.map((model) => {
                const optionValue = `${model.providerId}::${model.id}`;
                return (
                  <option key={optionValue} value={optionValue}>
                    [{model.providerName}] {model.label}
                  </option>
                );
              })
            ) : (
              <option value="">Sin modelos disponibles</option>
            )}
          </select>
        </label>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto bg-slate-50/60 p-5">
        {!modelsLoading && models.length === 0 && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            {HUB_COPY.noModelsAvailable}
          </div>
        )}

        {messages.length === 0 && !showOptimisticUser && !streaming && (
          <p className="py-12 text-center text-sm text-slate-500">
            {HUB_COPY.emptyMessages}
          </p>
        )}

        {messages.map((msg) =>
          msg.role === "user" ? (
            <div
              key={msg.id}
              className="ml-auto max-w-[82%] rounded-2xl rounded-br-sm bg-sky-700 px-4 py-2.5 text-sm text-white"
            >
              <div className="whitespace-pre-wrap leading-relaxed">
                {msg.content}
              </div>
            </div>
          ) : (
            <div
              key={msg.id}
              className="mr-auto max-w-[85%] rounded-2xl rounded-bl-sm border border-slate-200 bg-white px-4 py-3 shadow-xs"
            >
              <MarkdownMessage content={msg.content} />
              <div className="mt-2.5 flex items-center justify-between gap-3 border-t border-slate-100 pt-2">
                <span className="text-[11px] text-slate-400">{msg.model}</span>
                <button
                  type="button"
                  onClick={() => void handleCopy(msg.id, msg.content)}
                  className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600 transition hover:bg-slate-100"
                >
                  {copiedId === msg.id
                    ? HUB_COPY.copiedButton
                    : HUB_COPY.copyButton}
                </button>
              </div>
            </div>
          )
        )}

        {showOptimisticUser && pendingUserMessage && (
          <div className="ml-auto max-w-[82%] rounded-2xl rounded-br-sm bg-sky-700 px-4 py-2.5 text-sm text-white">
            <div className="whitespace-pre-wrap leading-relaxed">
              {pendingUserMessage}
            </div>
          </div>
        )}

        {streaming && (
          <div className="mr-auto max-w-[85%] rounded-2xl rounded-bl-sm border border-slate-200 bg-white px-4 py-3 shadow-xs">
            {streamingContent ? (
              <MarkdownMessage content={streamingContent} />
            ) : (
              <span className="text-sm text-slate-500">
                {HUB_COPY.streamingIndicator}
              </span>
            )}
          </div>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="mx-5 mt-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-800"
        >
          {error}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void onSendMessage();
        }}
        className="flex items-end gap-2.5 border-t border-slate-200 bg-white p-4"
      >
        <textarea
          rows={2}
          value={input}
          onChange={(e) => onInputChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void onSendMessage();
            }
          }}
          placeholder={HUB_COPY.composerPlaceholder}
          disabled={streaming || models.length === 0}
          className="min-h-[44px] flex-1 resize-none rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-600/20 disabled:cursor-not-allowed disabled:bg-slate-100"
        />
        <button
          type="submit"
          disabled={streaming || models.length === 0 || !input.trim()}
          className="rounded-xl bg-sky-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {streaming ? HUB_COPY.sendingButton : HUB_COPY.sendButton}
        </button>
      </form>
    </div>
  );
}
