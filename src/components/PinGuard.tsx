"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { isPinEnabled, isUnlockedSession } from "@/lib/pin";
import { PinLockScreen } from "./PinLockScreen";

export function PinGuard({ children }: { children: React.ReactNode }) {
  const { currentUserId, isReady } = useAuth();
  const [unlocked, setUnlocked] = useState(false);
  const [checkDone, setCheckDone] = useState(false);

  useEffect(() => {
    if (!isReady) return;
    setUnlocked(isUnlockedSession());
    setCheckDone(true);
  }, [isReady]);

  const showLock =
    checkDone && currentUserId != null && isPinEnabled() && !unlocked;

  if (showLock) {
    return <PinLockScreen onUnlock={() => setUnlocked(true)} />;
  }
  return <>{children}</>;
}
