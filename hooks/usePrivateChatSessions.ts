"use client";

import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  updateDoc,
  where,
} from "firebase/firestore";
import { useEffect, useState } from "react";
import { getFirebaseAuth, getFirebaseDb } from "@/lib/firebase/client";
import type { ChatSessionItem } from "@/types/ai";

export function usePrivateChatSessions(clientId: string) {
  const [sessions, setSessions] = useState<ChatSessionItem[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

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
        setError(err.message || "No se pudieron cargar tus conversaciones.");
      }
    );

    return () => unsub();
  }, [clientId]);

  const startNewChat = () => {
    setError(null);
    setActiveSessionId(null);
  };

  const selectSession = (sessionId: string) => {
    setError(null);
    setActiveSessionId(sessionId);
  };

  const renameSession = async (sessionId: string, title: string) => {
    const cleanTitle = title.trim();
    if (!cleanTitle) return;
    await updateDoc(doc(getFirebaseDb(), "chatSessions", sessionId), {
      title: cleanTitle.slice(0, 120),
      updatedAt: new Date().toISOString(),
    });
  };

  const deleteSession = async (sessionId: string) => {
    await deleteDoc(doc(getFirebaseDb(), "chatSessions", sessionId));
    if (activeSessionId === sessionId) {
      setActiveSessionId(null);
    }
  };

  return {
    sessions,
    activeSessionId,
    setActiveSessionId,
    sessionsError: error,
    startNewChat,
    selectSession,
    renameSession,
    deleteSession,
  };
}
