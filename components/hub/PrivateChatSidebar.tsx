"use client";

import { useState } from "react";
import { HUB_COPY } from "@/constants/hub";
import type { PrivateChatSidebarProps } from "@/types/hub";

function formatSessionDate(isoDate: string): string {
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

export function PrivateChatSidebar({
  sessions,
  activeSessionId,
  disabled,
  onNewChat,
  onSelectSession,
  onRenameSession,
  onDeleteSession,
}: PrivateChatSidebarProps) {
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState("");

  const startRename = (sessionId: string, currentTitle: string) => {
    setRenamingId(sessionId);
    setDraftTitle(currentTitle);
  };

  const commitRename = async (sessionId: string) => {
    if (draftTitle.trim()) {
      await onRenameSession(sessionId, draftTitle);
    }
    setRenamingId(null);
  };

  const handleDelete = async (sessionId: string) => {
    if (typeof window !== "undefined" && !window.confirm(HUB_COPY.deleteConfirm)) {
      return;
    }
    await onDeleteSession(sessionId);
  };

  return (
    <aside className="flex flex-col border-b border-slate-200 bg-slate-50 p-4 lg:border-r lg:border-b-0">
      <button
        type="button"
        onClick={onNewChat}
        disabled={disabled}
        className="w-full rounded-xl bg-slate-900 px-3.5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {HUB_COPY.newChatButton}
      </button>

      <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
        {HUB_COPY.sessionsHeading}
      </p>

      <div className="mt-2 flex max-h-64 flex-col gap-1.5 overflow-y-auto lg:max-h-[calc(100vh-190px)]">
        {sessions.length ? (
          sessions.map((session) => {
            const isActive = session.id === activeSessionId;
            const isRenaming = renamingId === session.id;

            return (
              <div
                key={session.id}
                className={
                  isActive
                    ? "rounded-xl border border-sky-200 bg-sky-50 p-2.5 text-slate-900"
                    : "rounded-xl border border-transparent p-2.5 text-slate-700 hover:bg-slate-200/60"
                }
              >
                {isRenaming ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      void commitRename(session.id);
                    }}
                    className="flex flex-col gap-1.5"
                  >
                    <input
                      value={draftTitle}
                      onChange={(e) => setDraftTitle(e.target.value)}
                      autoFocus
                      className="w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-xs text-slate-900 focus:border-sky-600 focus:outline-none"
                    />
                    <div className="flex justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setRenamingId(null)}
                        className="rounded px-2 py-0.5 text-[11px] text-slate-600 hover:bg-slate-200"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="rounded bg-sky-700 px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-sky-800"
                      >
                        Guardar
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => onSelectSession(session.id)}
                      className="w-full text-left"
                    >
                      <p className="truncate text-sm font-medium">
                        {session.title}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {formatSessionDate(session.updatedAt)}
                      </p>
                    </button>
                    <div className="mt-1.5 flex items-center gap-2">
                      <button
                        type="button"
                        disabled={disabled}
                        onClick={() => startRename(session.id, session.title)}
                        className="text-[11px] font-medium text-slate-500 hover:text-slate-800"
                      >
                        Renombrar
                      </button>
                      <button
                        type="button"
                        disabled={disabled}
                        onClick={() => void handleDelete(session.id)}
                        className="text-[11px] font-medium text-rose-600 hover:text-rose-800"
                      >
                        Eliminar
                      </button>
                    </div>
                  </>
                )}
              </div>
            );
          })
        ) : (
          <p className="py-2 text-xs text-slate-500">
            {HUB_COPY.emptySessions}
          </p>
        )}
      </div>
    </aside>
  );
}
