"use client";

import { useState, useEffect, useRef } from "react";
import { ShieldAlert } from "lucide-react";
import { getSafeWord, setWishlistLockUntil } from "@/lib/store";
import { useSync } from "@/contexts/SyncContext";

const LOCK_DURATION_MS = 60 * 60 * 1000; // 1 heure

export function SafeWordButton() {
  const [open, setOpen] = useState(false);
  const [config, setConfig] = useState<ReturnType<typeof getSafeWord>>(null);
  const sync = useSync();
  const dismissedPanicAt = useRef(0);

  useEffect(() => {
    setConfig(getSafeWord());
  }, [open]);

  // Overlay automatique quand l'autre a déclenché le panic (sync)
  useEffect(() => {
    if (sync.remotePanicAt == null || sync.remotePanicAt <= dismissedPanicAt.current) return;
    setOpen(true);
  }, [sync.remotePanicAt]);

  const word = config?.word || "Safe-Word";
  const instructions =
    config?.instructions ||
    "En cas d'urgence : arrêter immédiatement toute activité, délier si nécessaire, prendre soin de l'autre. Rester calme et bienveillant.";
  const aftercare =
    config?.aftercare ||
    "Boire de l'eau, se couvrir, garder un contact visuel. Prendre le temps de revenir au calme.";

  const handleOpen = () => {
    const now = Date.now();
    if (typeof window !== "undefined") {
      localStorage.setItem("ecrin_panic_triggered_at", String(now));
    }
    setWishlistLockUntil(now + LOCK_DURATION_MS);
    setOpen(true);
    sync.push();
  };

  const handleClose = () => {
    dismissedPanicAt.current = sync.remotePanicAt ?? Date.now();
    setOpen(false);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-ecrin-safe text-white shadow-lg transition hover:scale-105 hover:shadow-ecrin-gold focus:outline-none focus:ring-2 focus:ring-ecrin-gold-400"
        title="STOP - Procédure d'urgence"
        aria-label="Afficher STOP et procédure d'urgence"
      >
        <ShieldAlert className="h-7 w-7" />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-slate-950 p-4 min-h-[100dvh] safe-area-inset"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="panic-title"
        >
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <span className="font-serif text-[20vw] font-bold tracking-tighter text-ecrin-safe/20 select-none" aria-hidden>
              STOP
            </span>
          </div>
          <div className="relative flex max-h-[90vh] w-full max-w-lg flex-col overflow-auto rounded-2xl border-2 border-ecrin-safe bg-gradient-to-b from-slate-950 to-ecrin-purple-950 p-6 shadow-2xl shadow-[0_0_40px_rgba(196,30,58,0.3)]">
            <h1
              id="panic-title"
              className="mb-2 font-serif text-3xl font-bold tracking-wide text-ecrin-safe"
            >
              STOP — PROCÉDURE D&apos;URGENCE
            </h1>
            <p className="mb-4 text-sm font-medium text-ecrin-gold-400">
              Mot à dire pour arrêter immédiatement :
            </p>
            <p className="mb-6 rounded-xl bg-ecrin-dark p-4 font-mono text-xl font-semibold text-white ring-2 ring-ecrin-safe/50">
              {word}
            </p>
            <p className="mb-2 text-sm font-medium text-ecrin-gold-400">
              Consignes d&apos;urgence
            </p>
            <p className="mb-6 whitespace-pre-wrap text-ecrin-purple-300">
              {instructions}
            </p>
            <p className="mb-2 text-sm font-medium text-ecrin-gold-400">
              Aftercare recommandé
            </p>
            <p className="mb-6 whitespace-pre-wrap text-ecrin-purple-400">
              {aftercare}
            </p>
            <p className="mb-4 text-xs text-ecrin-purple-500">
              La Boîte à Fantasmes est verrouillée 1h pour privilégier la discussion à deux.
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="w-full rounded-xl bg-ecrin-safe py-3 font-medium text-white transition hover:bg-ecrin-crimson"
            >
              J&apos;ai compris
            </button>
          </div>
        </div>
      )}
    </>
  );
}
