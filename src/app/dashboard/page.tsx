"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, X } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useSync } from "@/contexts/SyncContext";
import {
  getMoods,
  setMoods,
  getMoodOptions,
  setMoodOptions,
  getUsers,
  updateUserDisplay,
} from "@/lib/store";
import { Modal } from "@/components/ui/Modal";
import type { UserId } from "@/types";

const DEFAULT_OPTIONS_A = ["Créative", "Exigeante", "Taquine", "Sévère", "Douce", "Dominante"];
const DEFAULT_OPTIONS_B = ["Soumis", "Obéissant", "Joueur", "Dominant", "Neutre", "Romantique"];
const DEFAULT_OPTIONS: Record<UserId, string[]> = { A: DEFAULT_OPTIONS_A, B: DEFAULT_OPTIONS_B };

export default function DashboardPage() {
  const router = useRouter();
  const { currentUserId, isReady } = useAuth();
  const sync = useSync();
  const [moods, setMoodsState] = useState<Record<UserId, string>>({ A: "", B: "" });
  const [options, setOptionsState] = useState<Record<UserId, string[]>>({ A: [], B: [] });
  const [users, setUsersState] = useState<ReturnType<typeof getUsers>>([]);
  const [addMoodFor, setAddMoodFor] = useState<UserId | null>(null);
  const [newMoodLabel, setNewMoodLabel] = useState("");
  const [editCardFor, setEditCardFor] = useState<UserId | null>(null);
  const [editDisplayName, setEditDisplayName] = useState("");
  const [editDisplayRole, setEditDisplayRole] = useState("");

  const refresh = () => {
    const list = getMoods();
    const byUser: Record<UserId, string> = { A: "", B: "" };
    list.forEach((m) => {
      byUser[m.userId] = m.label;
    });
    setMoodsState(byUser);
    const optA = getMoodOptions("A");
    const optB = getMoodOptions("B");
    setOptionsState({
      A: optA.length > 0 ? optA : DEFAULT_OPTIONS.A,
      B: optB.length > 0 ? optB : DEFAULT_OPTIONS.B,
    });
    setUsersState(getUsers());
  };

  useEffect(() => {
    if (!isReady || !currentUserId) {
      if (isReady && !currentUserId) router.replace("/");
      return;
    }
    refresh();
  }, [currentUserId, isReady, router, sync.lastSyncAt]);

  const setMood = (userId: UserId, label: string) => {
    if (!currentUserId) return;
    const list = getMoods().filter((m) => m.userId !== userId);
    list.push({
      userId,
      label,
      updatedAt: new Date().toISOString(),
      updatedBy: currentUserId,
    });
    setMoods(list);
    setMoodsState((prev) => ({ ...prev, [userId]: label }));
    sync.push();
  };

  const addMood = (userId: UserId) => {
    const trimmed = newMoodLabel.trim();
    if (!trimmed) return;
    const opts = getMoodOptions(userId);
    const next = opts.length > 0 ? opts : DEFAULT_OPTIONS[userId];
    if (next.includes(trimmed)) {
      setNewMoodLabel("");
      setAddMoodFor(null);
      return;
    }
    const updated = [...next, trimmed];
    setMoodOptions(userId, updated);
    setOptionsState((prev) => ({ ...prev, [userId]: updated }));
    setMood(userId, trimmed);
    setNewMoodLabel("");
    setAddMoodFor(null);
    sync.push();
  };

  const removeMood = (userId: UserId, label: string) => {
    const opts = getMoodOptions(userId);
    const next = opts.length > 0 ? opts : DEFAULT_OPTIONS[userId];
    const updated = next.filter((l) => l !== label);
    setMoodOptions(userId, updated);
    setOptionsState((prev) => ({ ...prev, [userId]: updated }));
    sync.push();
    const current = getMoods().find((m) => m.userId === userId)?.label;
    if (current === label) {
      const newCurrent = updated[0] ?? "";
      const list = getMoods().filter((m) => m.userId !== userId);
      if (newCurrent)
        list.push({
          userId,
          label: newCurrent,
          updatedAt: new Date().toISOString(),
          updatedBy: currentUserId ?? undefined,
        });
      setMoods(list);
      setMoodsState((prev) => ({ ...prev, [userId]: newCurrent }));
    } else {
      setMoodsState((prev) => ({ ...prev, [userId]: getMoods().find((m) => m.userId === userId)?.label ?? "" }));
    }
  };

  const saveCardEdit = (userId: UserId) => {
    updateUserDisplay(userId, {
      displayName: editDisplayName.trim() || undefined,
      displayRole: editDisplayRole.trim() || undefined,
    });
    setUsersState(getUsers());
    setEditCardFor(null);
    sync.push();
  };

  if (!currentUserId) return null;

  const displayName = (uid: UserId) =>
    users.find((u) => u.id === uid)?.displayName || (uid === "A" ? "Elle" : "Lui");
  const displayRole = (uid: UserId) =>
    users.find((u) => u.id === uid)?.displayRole || (uid === "A" ? "Sadique" : "Switch");

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="font-serif text-3xl font-bold text-ecrin-gold-400">Dashboard</h1>
      <p className="mt-1 text-ecrin-purple-500">Mood du moment</p>

      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        {(["A", "B"] as const).map((uid) => {
          const canEdit = currentUserId === uid;
          const moodList = options[uid];
          const currentMood = moods[uid];

          return (
            <div
              key={uid}
              className="rounded-2xl border border-ecrin-gold-500/30 bg-gradient-to-br from-slate-950/80 to-ecrin-purple-950/80 p-6 shadow-ecrin transition-all duration-300"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-serif font-semibold text-ecrin-gold-400">
                    {displayName(uid)}
                  </h2>
                  <p className="mt-1 text-sm text-ecrin-purple-500">{displayRole(uid)}</p>
                </div>
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditCardFor(uid);
                      setEditDisplayName(displayName(uid));
                      setEditDisplayRole(displayRole(uid));
                    }}
                    className="rounded-lg p-2 text-ecrin-purple-500 hover:bg-ecrin-purple-800 hover:text-ecrin-gold-400 transition"
                    title="Modifier le titre"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                {moodList.map((label) => {
                  const isActive = currentMood === label;
                  return (
                    <span
                      key={label}
                      className={`group relative inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-sm font-medium transition-all duration-300 ease-out ${
                        isActive
                          ? "border-ecrin-gold-400 bg-ecrin-gold-400/20 text-ecrin-gold-400 shadow-[0_0_20px_rgba(212,175,55,0.35)] ring-2 ring-ecrin-gold-400/50 ring-offset-2 ring-offset-ecrin-dark"
                          : "border-ecrin-purple-700 text-ecrin-purple-500 hover:border-ecrin-purple-600"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => canEdit && setMood(uid, label)}
                        className={!canEdit ? "cursor-default" : ""}
                      >
                        {label}
                      </button>
                      {canEdit && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeMood(uid, label);
                          }}
                          className="ml-0.5 rounded p-0.5 opacity-0 group-hover:opacity-100 transition text-ecrin-purple-400 hover:text-red-400 hover:bg-red-400/10"
                          aria-label="Supprimer ce mood"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </span>
                  );
                })}
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => setAddMoodFor(uid)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-dashed border-ecrin-purple-600 text-ecrin-purple-500 hover:border-ecrin-gold-400 hover:text-ecrin-gold-400 transition"
                    title="Ajouter un mood"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                )}
              </div>

              <p className="mt-4 text-2xl font-serif font-medium text-ecrin-purple-400 transition-all duration-300">
                {currentMood || "—"}
              </p>
              {(() => {
                const moodEntry = getMoods().find((m) => m.userId === uid);
                if (!moodEntry?.updatedAt) return null;
                return (
                  <p className="mt-2 text-xs text-ecrin-purple-600">
                    Modifié le {new Date(moodEntry.updatedAt).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                    {moodEntry.updatedBy != null && ` par ${displayName(moodEntry.updatedBy)}`}
                  </p>
                );
              })()}
            </div>
          );
        })}
      </div>

      <Modal
        open={addMoodFor !== null}
        onClose={() => {
          setAddMoodFor(null);
          setNewMoodLabel("");
        }}
        title="Ajouter un mood"
      >
        <div className="space-y-4">
          <label className="block text-sm font-medium text-ecrin-gold-400">Libellé</label>
          <input
            value={newMoodLabel}
            onChange={(e) => setNewMoodLabel(e.target.value)}
            placeholder="Ex. Envie, Doux..."
            className="w-full rounded-lg border border-ecrin-purple-700 bg-ecrin-dark px-4 py-2 text-white placeholder-ecrin-purple-600"
            onKeyDown={(e) => e.key === "Enter" && addMoodFor && addMood(addMoodFor)}
          />
          <div className="flex gap-2 justify-end">
            <button
              type="button"
              onClick={() => setAddMoodFor(null)}
              className="rounded-lg border border-ecrin-purple-700 px-4 py-2 text-ecrin-purple-400"
            >
              Annuler
            </button>
            <button
              type="button"
              onClick={() => addMoodFor && addMood(addMoodFor)}
              className="rounded-lg bg-ecrin-gold-500 px-4 py-2 font-medium text-ecrin-dark hover:bg-ecrin-gold-400"
            >
              Ajouter
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        open={editCardFor !== null}
        onClose={() => setEditCardFor(null)}
        title="Modifier le titre"
      >
        <div className="space-y-4">
          <label className="block text-sm font-medium text-ecrin-gold-400">Nom affiché</label>
          <input
            value={editDisplayName}
            onChange={(e) => setEditDisplayName(e.target.value)}
            placeholder="Elle / Lui"
            className="w-full rounded-lg border border-ecrin-purple-700 bg-ecrin-dark px-4 py-2 text-white placeholder-ecrin-purple-600"
          />
          <label className="block text-sm font-medium text-ecrin-gold-400">Rôle affiché</label>
          <input
            value={editDisplayRole}
            onChange={(e) => setEditDisplayRole(e.target.value)}
            placeholder="Sadique / Switch"
            className="w-full rounded-lg border border-ecrin-purple-700 bg-ecrin-dark px-4 py-2 text-white placeholder-ecrin-purple-600"
          />
          <div className="flex gap-2 justify-end">
            <button
              type="button"
              onClick={() => setEditCardFor(null)}
              className="rounded-lg border border-ecrin-purple-700 px-4 py-2 text-ecrin-purple-400"
            >
              Annuler
            </button>
            <button
              type="button"
              onClick={() => editCardFor && saveCardEdit(editCardFor)}
              className="rounded-lg bg-ecrin-gold-500 px-4 py-2 font-medium text-ecrin-dark hover:bg-ecrin-gold-400"
            >
              Enregistrer
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
