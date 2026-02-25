"use client";

import { useState, useCallback } from "react";
import { Lock } from "lucide-react";
import { verifyPin, setUnlockedSession } from "@/lib/pin";

interface PinLockScreenProps {
  onUnlock: () => void;
}

export function PinLockScreen({ onUnlock }: PinLockScreenProps) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      setError("");
      if (!pin.trim()) return;
      if (verifyPin(pin.trim())) {
        setUnlockedSession();
        setPin("");
        onUnlock();
      } else {
        setError("Code incorrect");
        setPin("");
      }
    },
    [pin, onUnlock]
  );

  return (
    <div className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-gradient-to-br from-slate-950 via-ecrin-dark to-ecrin-purple-950 p-4">
      <div className="w-full max-w-xs rounded-2xl border border-ecrin-gold-500/30 bg-ecrin-purple-950/80 p-6 shadow-ecrin">
        <div className="flex justify-center text-ecrin-gold-400">
          <Lock className="h-12 w-12" />
        </div>
        <h1 className="mt-4 text-center font-serif text-xl font-semibold text-ecrin-gold-400">
          L&apos;Écrin
        </h1>
        <p className="mt-1 text-center text-sm text-ecrin-purple-500">
          Entrez votre code PIN
        </p>
        <form onSubmit={handleSubmit} className="mt-6">
          <input
            type="password"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete="off"
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 8))}
            placeholder="••••"
            className="w-full rounded-xl border border-ecrin-purple-700 bg-ecrin-dark px-4 py-3 text-center text-lg tracking-[0.5em] text-white placeholder-ecrin-purple-600 focus:border-ecrin-gold-400 focus:outline-none focus:ring-1 focus:ring-ecrin-gold-400"
            aria-label="Code PIN"
          />
          {error && (
            <p className="mt-2 text-center text-sm text-red-400" role="alert">
              {error}
            </p>
          )}
          <button
            type="submit"
            className="mt-4 w-full rounded-xl bg-ecrin-gold-500 py-3 font-medium text-ecrin-dark transition hover:bg-ecrin-gold-400"
          >
            Déverrouiller
          </button>
        </form>
      </div>
    </div>
  );
}
