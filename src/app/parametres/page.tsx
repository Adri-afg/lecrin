"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldAlert, Lock } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { getSafeWord, setSafeWord } from "@/lib/store";
import {
  isPinEnabled,
  setPinEnabled,
  setPin,
  verifyPin,
  clearUnlockedSession,
  setUnlockedSession,
} from "@/lib/pin";

export default function ParametresPage() {
  const router = useRouter();
  const { currentUserId, isReady } = useAuth();
  const [word, setWord] = useState("");
  const [instructions, setInstructions] = useState("");
  const [aftercare, setAftercare] = useState("");
  const [pinEnabled, setPinEnabledState] = useState(false);
  const [pinValue, setPinValue] = useState("");
  const [pinConfirm, setPinConfirm] = useState("");
  const [pinError, setPinError] = useState("");
  const [disablePinInput, setDisablePinInput] = useState("");

  useEffect(() => {
    if (!isReady || !currentUserId) {
      if (isReady && !currentUserId) router.replace("/");
      return;
    }
    setPinEnabledState(isPinEnabled());
    const config = getSafeWord();
    if (config) {
      setWord(config.word);
      setInstructions(config.instructions);
      setAftercare(config.aftercare ?? "");
    } else {
      setInstructions(
        "En cas d'urgence : arrêter immédiatement toute activité, délier si nécessaire, prendre soin de l'autre. Rester calme et bienveillant."
      );
      setAftercare("Boire de l'eau, se couvrir, garder un contact visuel. Prendre le temps de revenir au calme.");
    }
  }, [currentUserId, isReady, router]);

  const handleSave = () => {
    setSafeWord({
      word: word.trim() || "Safe-Word",
      instructions: instructions.trim(),
      aftercare: aftercare.trim() || undefined,
      updatedAt: new Date().toISOString(),
    });
  };

  if (!currentUserId) return null;

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-serif text-3xl font-bold text-ecrin-gold-400">
        Paramètres
      </h1>
      <p className="mt-1 text-ecrin-purple-500">Safe-Word et consignes d'urgence</p>

      <div className="mt-8 rounded-2xl border border-ecrin-purple-800/50 bg-ecrin-purple-950/60 p-6">
        <div className="flex items-center gap-2 text-ecrin-safe">
          <ShieldAlert className="h-6 w-6" />
          <h2 className="text-xl font-semibold">Safe-Word</h2>
        </div>
        <p className="mt-2 text-sm text-ecrin-purple-500">
          Le mot à dire pour arrêter immédiatement. Les consignes s'affichent dans le bouton rouge en bas à droite.
        </p>
        <label className="mt-4 block text-sm font-medium text-ecrin-gold-400">
          Mot
        </label>
        <input
          value={word}
          onChange={(e) => setWord(e.target.value)}
          placeholder="Ex. Pomme, Rouge..."
          className="mt-2 w-full rounded-lg border border-ecrin-purple-700 bg-ecrin-dark px-4 py-2 text-white placeholder-ecrin-purple-600"
        />
        <label className="mt-4 block text-sm font-medium text-ecrin-gold-400">
          Consignes d'urgence (affichées dans la modale)
        </label>
        <textarea
          value={instructions}
          onChange={(e) => setInstructions(e.target.value)}
          placeholder="Que faire en cas d'utilisation du safe-word..."
          rows={4}
          className="mt-2 w-full rounded-lg border border-ecrin-purple-700 bg-ecrin-dark px-4 py-2 text-white placeholder-ecrin-purple-600"
        />
        <label className="mt-4 block text-sm font-medium text-ecrin-gold-400">
          Consignes d&apos;aftercare (affichées dans l&apos;overlay STOP)
        </label>
        <textarea
          value={aftercare}
          onChange={(e) => setAftercare(e.target.value)}
          placeholder="Boire de l'eau, couverture, contact visuel..."
          rows={3}
          className="mt-2 w-full rounded-lg border border-ecrin-purple-700 bg-ecrin-dark px-4 py-2 text-white placeholder-ecrin-purple-600"
        />
        <button
          type="button"
          onClick={handleSave}
          className="mt-6 rounded-xl bg-ecrin-gold-500 px-6 py-2.5 font-medium text-ecrin-dark transition hover:bg-ecrin-gold-400"
        >
          Enregistrer
        </button>
      </div>

      <div className="mt-8 rounded-2xl border border-ecrin-purple-800/50 bg-ecrin-purple-950/60 p-6">
        <div className="flex items-center gap-2 text-ecrin-gold-400">
          <Lock className="h-6 w-6" />
          <h2 className="text-xl font-semibold">Verrouillage</h2>
        </div>
        <p className="mt-2 text-sm text-ecrin-purple-500">
          Exiger un code PIN pour ouvrir l&apos;app (après connexion au couple). Biométrie (WebAuthn) : à venir.
        </p>
        {pinEnabled ? (
          <div className="mt-4">
            <p className="text-sm text-ecrin-purple-400">PIN activé. Pour désactiver, entrez le code actuel :</p>
            <input
              type="password"
              inputMode="numeric"
              pattern="[0-9]*"
              value={disablePinInput}
              onChange={(e) => setDisablePinInput(e.target.value.replace(/\D/g, "").slice(0, 8))}
              placeholder="Code actuel"
              className="mt-2 w-full rounded-lg border border-ecrin-purple-700 bg-ecrin-dark px-4 py-2 text-white placeholder-ecrin-purple-600"
            />
            <button
              type="button"
              onClick={() => {
                if (verifyPin(disablePinInput)) {
                  setPinEnabled(false);
                  clearUnlockedSession();
                  setPinEnabledState(false);
                  setDisablePinInput("");
                }
              }}
              className="mt-3 rounded-lg border border-ecrin-purple-600 px-4 py-2 text-sm text-ecrin-purple-400 hover:bg-ecrin-purple-800"
            >
              Désactiver le PIN
            </button>
          </div>
        ) : (
          <div className="mt-4">
            <label className="block text-sm font-medium text-ecrin-gold-400">Nouveau code PIN (chiffres)</label>
            <input
              type="password"
              inputMode="numeric"
              pattern="[0-9]*"
              value={pinValue}
              onChange={(e) => setPinValue(e.target.value.replace(/\D/g, "").slice(0, 8))}
              placeholder="••••"
              className="mt-2 w-full rounded-lg border border-ecrin-purple-700 bg-ecrin-dark px-4 py-2 text-white placeholder-ecrin-purple-600"
            />
            <label className="mt-3 block text-sm font-medium text-ecrin-gold-400">Confirmer le code</label>
            <input
              type="password"
              inputMode="numeric"
              pattern="[0-9]*"
              value={pinConfirm}
              onChange={(e) => setPinConfirm(e.target.value.replace(/\D/g, "").slice(0, 8))}
              placeholder="••••"
              className="mt-2 w-full rounded-lg border border-ecrin-purple-700 bg-ecrin-dark px-4 py-2 text-white placeholder-ecrin-purple-600"
            />
            {pinError && <p className="mt-2 text-sm text-red-400">{pinError}</p>}
            <button
              type="button"
              onClick={() => {
                setPinError("");
                if (pinValue.length < 4) {
                  setPinError("Au moins 4 chiffres");
                  return;
                }
                if (pinValue !== pinConfirm) {
                  setPinError("Les codes ne correspondent pas");
                  return;
                }
                setPin(pinValue);
                setPinEnabled(true);
                setUnlockedSession();
                setPinEnabledState(true);
                setPinValue("");
                setPinConfirm("");
              }}
              className="mt-4 rounded-xl bg-ecrin-gold-500 px-6 py-2.5 font-medium text-ecrin-dark transition hover:bg-ecrin-gold-400"
            >
              Activer le PIN
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
