"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import {
  initSync,
  setSyncListener,
  startPolling,
  stopPolling,
  startRealtime,
  pushToServer,
  pullFromServer,
  hasNewInWishlist,
  hasNewInEnvies,
  hasNewInJournal,
  markVisitedWishlist,
  markVisitedEnvies,
  markVisitedJournal,
} from "@/lib/sync";
import { setWishlistLockUntil } from "@/lib/store";

const PANIC_LOCK_MS = 60 * 60 * 1000; // 1h

function getPanicTriggeredAt(): number | null {
  if (typeof window === "undefined") return null;
  const v = localStorage.getItem("ecrin_panic_triggered_at");
  if (!v) return null;
  const n = Number(v);
  return isNaN(n) ? null : n;
}

interface SyncState {
  lastSyncAt: number;
  hasNewWishlist: boolean;
  hasNewEnvies: boolean;
  hasNewJournal: boolean;
  remotePanicAt: number | null;
  push: () => Promise<void>;
  markWishlistSeen: () => void;
  markEnviesSeen: () => void;
  markJournalSeen: () => void;
}

const SyncContext = createContext<SyncState | null>(null);

export function SyncProvider({ children }: { children: React.ReactNode }) {
  const { roomId, currentUserId } = useAuth();
  const [lastSyncAt, setLastSyncAt] = useState(0);
  const [hasNewWishlist, setHasNewWishlist] = useState(false);
  const [hasNewEnvies, setHasNewEnvies] = useState(false);
  const [hasNewJournal, setHasNewJournal] = useState(false);
  const [remotePanicAt, setRemotePanicAt] = useState<number | null>(null);

  useEffect(() => {
    if (!roomId || !currentUserId) {
      stopPolling();
      return;
    }
    initSync(roomId);
    setSyncListener(() => {
      setLastSyncAt((t) => t + 1);
      setHasNewWishlist(hasNewInWishlist());
      setHasNewEnvies(hasNewInEnvies());
      setHasNewJournal(hasNewInJournal());
      const panicAt = getPanicTriggeredAt();
      if (panicAt != null) {
        setRemotePanicAt(panicAt);
        setWishlistLockUntil(panicAt + PANIC_LOCK_MS);
      }
    });
    pullFromServer().then(({ hasNew }) => {
      if (hasNew) {
        setHasNewWishlist(hasNewInWishlist());
        setHasNewEnvies(hasNewInEnvies());
        setHasNewJournal(hasNewInJournal());
      }
      const panicAt = getPanicTriggeredAt();
      if (panicAt != null) setRemotePanicAt(panicAt);
    });
    startPolling();
    startRealtime();
    return () => stopPolling();
  }, [roomId, currentUserId]);

  const push = useCallback(async () => {
    await pushToServer();
  }, []);

  const markWishlistSeen = useCallback(() => {
    markVisitedWishlist();
    setHasNewWishlist(false);
  }, []);

  const markEnviesSeen = useCallback(() => {
    markVisitedEnvies();
    setHasNewEnvies(false);
  }, []);

  const markJournalSeen = useCallback(() => {
    markVisitedJournal();
    setHasNewJournal(false);
  }, []);

  return (
    <SyncContext.Provider
      value={{
        lastSyncAt,
        hasNewWishlist,
        hasNewEnvies,
        hasNewJournal,
        remotePanicAt,
        push,
        markWishlistSeen,
        markEnviesSeen,
        markJournalSeen,
      }}
    >
      {children}
    </SyncContext.Provider>
  );
}

export function useSync() {
  const ctx = useContext(SyncContext);
  if (!ctx) throw new Error("useSync must be used within SyncProvider");
  return ctx;
}
