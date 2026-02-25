"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useSync } from "@/contexts/SyncContext";
import { getJournal, setJournal } from "@/lib/store";
import { generateId, formatDate } from "@/lib/utils";
import { Reactions } from "@/components/Reactions";
import { CommentList } from "@/components/CommentList";
import type { SessionJournalEntry, UserId, ReactionEmoji, CommentEntry } from "@/types";

export default function JournalPage() {
  const router = useRouter();
  const { currentUserId, isReady } = useAuth();
  const sync = useSync();
  const [entries, setEntries] = useState<SessionJournalEntry[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [mode, setMode] = useState<"new" | "add">("new");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [sessionDate, setSessionDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [activityType, setActivityType] = useState("");
  const [intensity, setIntensity] = useState(5);
  const [liked, setLiked] = useState("");
  const [toImprove, setToImprove] = useState("");
  const [commentFor, setCommentFor] = useState<{ id: string; content: string } | null>(null);

  useEffect(() => {
    if (!isReady || !currentUserId) {
      if (isReady && !currentUserId) router.replace("/");
      return;
    }
    sync.markJournalSeen();
    setEntries(getJournal());
  }, [currentUserId, isReady, router, sync.lastSyncAt]);

  const saveEntry = () => {
    if (!currentUserId) return;
    const list = getJournal();
    const now = new Date().toISOString();
    const newSessionId = mode === "new" ? generateId() : sessionId!;
    const date = mode === "new" ? sessionDate : (list.find((e) => e.sessionId === sessionId)?.sessionDate ?? sessionDate);
    const type = mode === "new" ? activityType.trim() : (list.find((e) => e.sessionId === sessionId)?.activityType ?? activityType);

    if (editingId) {
      const idx = list.findIndex((e) => e.id === editingId);
      if (idx === -1 || list[idx].authorId !== currentUserId) return;
      list[idx] = {
        ...list[idx],
        intensity,
        liked: liked.trim(),
        toImprove: toImprove.trim(),
        updatedAt: now,
        updatedBy: currentUserId,
      };
    } else {
      list.push({
        id: generateId(),
        sessionId: newSessionId,
        authorId: currentUserId,
        sessionDate: date,
        activityType: type,
        intensity,
        liked: liked.trim(),
        toImprove: toImprove.trim(),
        createdAt: now,
        updatedAt: now,
        updatedBy: currentUserId,
        reactions: [],
        comments: [],
      });
    }
    setJournal(list);
    setEntries(getJournal());
    setIntensity(5);
    setLiked("");
    setToImprove("");
    setEditingId(null);
    setSessionId(null);
    setShowForm(false);
    sync.push();
  };

  const deleteEntry = (id: string) => {
    const list = getJournal().filter((e) => e.id !== id);
    const entry = entries.find((e) => e.id === id);
    if (entry && entry.authorId !== currentUserId) return;
    setJournal(list);
    setEntries(list);
    setEditingId(null);
    sync.push();
  };

  const toggleReaction = (entryId: string, emoji: ReactionEmoji) => {
    if (!currentUserId) return;
    const list = getJournal();
    const entry = list.find((e) => e.id === entryId);
    if (!entry) return;
    const existing = entry.reactions.findIndex((r) => r.userId === currentUserId && r.emoji === emoji);
    let reactions = [...entry.reactions];
    if (existing >= 0) reactions = reactions.filter((_, i) => i !== existing);
    else reactions.push({ userId: currentUserId, emoji });
    entry.reactions = reactions;
    setJournal(list);
    setEntries(getJournal());
    sync.push();
  };

  const addComment = (entryId: string, content: string) => {
    if (!currentUserId || !content.trim()) return;
    const list = getJournal();
    const entry = list.find((e) => e.id === entryId);
    if (!entry) return;
    const comment: CommentEntry = {
      id: generateId(),
      authorId: currentUserId,
      content: content.trim(),
      createdAt: new Date().toISOString(),
    };
    entry.comments = [...entry.comments, comment];
    setJournal(list);
    setEntries(getJournal());
    setCommentFor(null);
    sync.push();
  };

  if (!currentUserId) return null;

  const authorNames: Record<UserId, string> = { A: "Elle", B: "Lui" };

  const sessions = entries.reduce<Map<string, SessionJournalEntry[]>>((acc, e) => {
    const sid = e.sessionId ?? e.id;
    if (!acc.has(sid)) acc.set(sid, []);
    acc.get(sid)!.push(e);
    return acc;
  }, new Map());

  const sortedSessions = Array.from(sessions.entries()).sort(
    (a, b) => (b[1][0]?.createdAt ?? "").localeCompare(a[1][0]?.createdAt ?? "")
  );

  return (
    <div className="mx-auto max-w-4xl">
      {sync.hasNewJournal && (
        <div className="mb-4 rounded-lg border border-ecrin-purple-500/50 bg-ecrin-purple-900/40 px-4 py-2 text-sm text-ecrin-gold-400/90 shadow-[0_0_12px_rgba(157,109,232,0.15)]">
          Nouvelle activité sur le Journal de Session
        </div>
      )}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-ecrin-gold-400">
            Journal de Session
          </h1>
          <p className="mt-1 text-ecrin-purple-500">
            Date, type d&apos;activité, intensité, ce qui a fonctionné, points d&apos;amélioration. Chacun peut ajouter sa note de débrief.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              setMode("new");
              setEditingId(null);
              setSessionId(null);
              setSessionDate(new Date().toISOString().slice(0, 10));
              setActivityType("");
              setIntensity(5);
              setLiked("");
              setToImprove("");
              setShowForm(true);
            }}
            className="flex items-center gap-2 rounded-xl border border-ecrin-gold-500/30 bg-ecrin-gold-500 px-4 py-2.5 font-medium text-ecrin-dark transition hover:bg-ecrin-gold-400"
          >
            <Plus className="h-5 w-5" />
            Nouvelle session
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("add");
              setEditingId(null);
              setIntensity(5);
              setLiked("");
              setToImprove("");
              setShowForm(true);
            }}
            className="rounded-xl border border-ecrin-gold-500/30 px-4 py-2.5 font-medium text-ecrin-purple-400 transition hover:bg-ecrin-purple-900/50"
          >
            Ajouter mon débrief
          </button>
        </div>
      </div>

      {showForm && (
        <div className="mt-6 rounded-2xl border border-ecrin-gold-500/30 bg-gradient-to-br from-slate-950/60 to-ecrin-purple-950/60 p-6 shadow-ecrin">
          {mode === "new" && (
            <>
              <label className="block text-sm font-medium text-ecrin-gold-400">Date de la session</label>
              <input
                type="date"
                value={sessionDate}
                onChange={(e) => setSessionDate(e.target.value)}
                className="mt-2 mb-4 w-full rounded-lg border border-ecrin-purple-700 bg-ecrin-dark px-4 py-2 text-white"
              />
              <label className="block text-sm font-medium text-ecrin-gold-400">Type d&apos;activité</label>
              <input
                value={activityType}
                onChange={(e) => setActivityType(e.target.value)}
                placeholder="Ex. Jeu de rôle, bondage, aftercare..."
                className="mt-2 mb-4 w-full rounded-lg border border-ecrin-purple-700 bg-ecrin-dark px-4 py-2 text-white placeholder-ecrin-purple-600"
              />
            </>
          )}
          {mode === "add" && (
            <>
              <label className="block text-sm font-medium text-ecrin-gold-400">Session à laquelle ajouter mon débrief</label>
              <select
                value={sessionId ?? ""}
                onChange={(e) => setSessionId(e.target.value || null)}
                className="mt-2 mb-4 w-full rounded-lg border border-ecrin-purple-700 bg-ecrin-dark px-4 py-2 text-white"
              >
                <option value="">— Choisir —</option>
                {sortedSessions.map(([sid, debriefs]) => {
                  const first = debriefs[0];
                  const label = `${first?.sessionDate ?? ""} · ${first?.activityType || "Session"}`;
                  return (
                    <option key={sid} value={sid}>
                      {label}
                    </option>
                  );
                })}
              </select>
            </>
          )}
          <label className="block text-sm font-medium text-ecrin-gold-400">Intensité (1–10)</label>
          <div className="mt-2 flex items-center gap-4">
            <input
              type="range"
              min={1}
              max={10}
              value={intensity}
              onChange={(e) => setIntensity(Number(e.target.value))}
              className="flex-1 accent-ecrin-gold-500"
            />
            <span className="w-8 text-center font-mono text-ecrin-gold-400">{intensity}</span>
          </div>
          <label className="mt-4 block text-sm font-medium text-ecrin-gold-400">Ce qui a fonctionné</label>
          <textarea
            value={liked}
            onChange={(e) => setLiked(e.target.value)}
            placeholder="Décris ce qui t'a plu..."
            rows={3}
            className="mt-2 w-full rounded-lg border border-ecrin-purple-700 bg-ecrin-dark px-4 py-2 text-white placeholder-ecrin-purple-600"
          />
          <label className="mt-4 block text-sm font-medium text-ecrin-gold-400">Points d&apos;amélioration</label>
          <textarea
            value={toImprove}
            onChange={(e) => setToImprove(e.target.value)}
            placeholder="Réglage des attaches, rythme, aftercare..."
            rows={3}
            className="mt-2 w-full rounded-lg border border-ecrin-purple-700 bg-ecrin-dark px-4 py-2 text-white placeholder-ecrin-purple-600"
          />
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={saveEntry}
              disabled={mode === "add" && !sessionId}
              className="rounded-lg bg-ecrin-gold-500 px-4 py-2 font-medium text-ecrin-dark disabled:opacity-50"
            >
              {editingId ? "Enregistrer" : "Enregistrer"}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg border border-ecrin-purple-700 px-4 py-2 text-ecrin-purple-400"
            >
              Annuler
            </button>
          </div>
        </div>
      )}

      <div className="mt-8 space-y-6">
        {sortedSessions.map(([sid, debriefs]) => {
          const first = debriefs[0];
          const sessionLabel = first?.sessionDate
            ? `${formatDate(first.sessionDate + "T12:00:00")} · ${first.activityType || "Session"}`
            : "Session";
          return (
            <div
              key={sid}
              className="rounded-2xl border border-ecrin-gold-500/30 bg-gradient-to-br from-slate-950/40 to-ecrin-purple-950/60 p-5 shadow-ecrin"
            >
              <h2 className="font-serif text-lg font-semibold text-ecrin-gold-400">{sessionLabel}</h2>
              <ul className="mt-4 space-y-4">
                {debriefs.map((entry) => (
                  <li key={entry.id} className="rounded-xl border border-ecrin-purple-800/50 bg-ecrin-dark/50 p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-ecrin-gold-400">Intensité {entry.intensity}/10</span>
                          <span className="text-ecrin-purple-600">·</span>
                          <span className="text-sm text-ecrin-purple-500">
                            {authorNames[entry.authorId]} · {formatDate(entry.updatedAt ?? entry.createdAt)}
                            {entry.updatedBy != null && (
                              <> · Modifié par {authorNames[entry.updatedBy]}</>
                            )}
                          </span>
                        </div>
                        {entry.liked && (
                          <p className="mt-2 text-ecrin-purple-300">
                            <span className="text-ecrin-gold-400/80">Aimé : </span>
                            {entry.liked}
                          </p>
                        )}
                        {entry.toImprove && (
                          <p className="mt-1 text-ecrin-purple-400">
                            <span className="text-ecrin-gold-400/80">À améliorer : </span>
                            {entry.toImprove}
                          </p>
                        )}
                      </div>
                      {entry.authorId === currentUserId && (
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(entry.id);
                              setSessionId(entry.sessionId);
                              setSessionDate(entry.sessionDate);
                              setActivityType(entry.activityType);
                              setIntensity(entry.intensity);
                              setLiked(entry.liked);
                              setToImprove(entry.toImprove);
                              setMode("new");
                              setShowForm(true);
                            }}
                            className="rounded-lg p-2 text-ecrin-purple-500 hover:bg-ecrin-purple-800 hover:text-ecrin-gold-400"
                            title="Modifier"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteEntry(entry.id)}
                            className="rounded-lg p-2 text-ecrin-purple-500 hover:bg-ecrin-crimson/20 hover:text-red-400"
                            title="Supprimer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </div>
                    <div className="mt-3">
                      <Reactions
                        reactions={entry.reactions}
                        currentUserId={currentUserId}
                        onToggle={(emoji) => toggleReaction(entry.id, emoji)}
                      />
                    </div>
                    <CommentList comments={entry.comments} authorNames={authorNames} />
                    {commentFor?.id === entry.id ? (
                      <div className="mt-3 flex gap-2">
                        <input
                          value={commentFor.content}
                          onChange={(e) => setCommentFor({ ...commentFor, content: e.target.value })}
                          placeholder="Commentaire..."
                          className="flex-1 rounded-lg border border-ecrin-purple-700 bg-ecrin-dark px-3 py-2 text-sm text-white"
                          onKeyDown={(e) => {
                            if (e.key === "Enter") addComment(entry.id, commentFor.content);
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => addComment(entry.id, commentFor.content)}
                          className="rounded-lg bg-ecrin-purple-700 px-3 py-2 text-sm text-white"
                        >
                          Envoyer
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setCommentFor({ id: entry.id, content: "" })}
                        className="mt-2 text-sm text-ecrin-purple-500 hover:text-ecrin-gold-400"
                      >
                        Ajouter un commentaire
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
