"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2, Lock } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useSync } from "@/contexts/SyncContext";
import { getWishlist, setWishlist, isWishlistLocked } from "@/lib/store";
import { generateId, formatDate } from "@/lib/utils";
import { Reactions } from "@/components/Reactions";
import { CommentList } from "@/components/CommentList";
import { Modal } from "@/components/ui/Modal";
import type { WishlistItem, WishlistStatus, UserId, ReactionEmoji, CommentEntry } from "@/types";

const STATUS_LABELS: Record<WishlistStatus, string> = {
  idee: "Idée",
  valide: "Validé",
  fait: "Fait",
};

export default function WishlistPage() {
  const router = useRouter();
  const { currentUserId, isReady } = useAuth();
  const sync = useSync();
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [locked, setLocked] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [formTitle, setFormTitle] = useState("");
  const [formDesc, setFormDesc] = useState("");
  const [formStatus, setFormStatus] = useState<WishlistStatus>("idee");
  const [commentFor, setCommentFor] = useState<{ id: string; content: string } | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    if (!isReady || !currentUserId) {
      if (isReady && !currentUserId) router.replace("/");
      return;
    }
    sync.markWishlistSeen();
    const refresh = () => {
      setItems(getWishlist());
      setLocked(isWishlistLocked());
    };
    refresh();
    const t = setInterval(refresh, 60_000);
    return () => clearInterval(t);
  }, [currentUserId, isReady, router, sync.lastSyncAt]);

  const saveItem = () => {
    if (!formTitle.trim() || !currentUserId || locked) return;
    const list = getWishlist();
    if (editingId) {
      const idx = list.findIndex((i) => i.id === editingId);
      if (idx === -1 || list[idx].authorId !== currentUserId) return;
      list[idx] = {
        ...list[idx],
        title: formTitle.trim(),
        description: formDesc.trim() || undefined,
        status: formStatus,
        updatedAt: new Date().toISOString(),
        updatedBy: currentUserId,
      };
    } else {
      list.push({
        id: generateId(),
        authorId: currentUserId,
        title: formTitle.trim(),
        description: formDesc.trim() || undefined,
        status: formStatus,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        updatedBy: currentUserId,
        reactions: [],
        comments: [],
      });
    }
    setWishlist(list);
    setItems(list);
    setFormTitle("");
    setFormDesc("");
    setFormStatus("idee");
    setEditingId(null);
    setShowForm(false);
    setModalOpen(false);
    sync.push();
  };

  const deleteItem = (id: string) => {
    if (locked) return;
    const list = getWishlist().filter((i) => i.id !== id);
    const item = items.find((i) => i.id === id);
    if (item && item.authorId !== currentUserId) return;
    setWishlist(list);
    setItems(list);
    setEditingId(null);
    sync.push();
  };

  const toggleReaction = (itemId: string, emoji: ReactionEmoji) => {
    if (!currentUserId) return;
    const list = getWishlist();
    const item = list.find((i) => i.id === itemId);
    if (!item) return;
    const existing = item.reactions.findIndex((r) => r.userId === currentUserId && r.emoji === emoji);
    let reactions = [...item.reactions];
    if (existing >= 0) reactions = reactions.filter((_, i) => i !== existing);
    else reactions.push({ userId: currentUserId, emoji });
    item.reactions = reactions;
    setWishlist(list);
    setItems(getWishlist());
    sync.push();
  };

  const addComment = (itemId: string, content: string) => {
    if (!currentUserId || !content.trim()) return;
    const list = getWishlist();
    const item = list.find((i) => i.id === itemId);
    if (!item) return;
    const comment: CommentEntry = {
      id: generateId(),
      authorId: currentUserId,
      content: content.trim(),
      createdAt: new Date().toISOString(),
    };
    item.comments = [...item.comments, comment];
    setWishlist(list);
    setItems(getWishlist());
    setCommentFor(null);
    sync.push();
  };

  if (!currentUserId) return null;

  const authorNames: Record<UserId, string> = { A: "Elle", B: "Lui" };

  return (
    <div className="mx-auto max-w-4xl">
      {sync.hasNewWishlist && (
        <div className="mb-4 rounded-lg border border-ecrin-purple-500/50 bg-ecrin-purple-900/40 px-4 py-2 text-sm text-ecrin-gold-400/90 shadow-[0_0_12px_rgba(157,109,232,0.15)]">
          Nouvelle activité sur la Boîte à Fantasmes
        </div>
      )}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-ecrin-gold-400">
            Boîte à Fantasmes
          </h1>
          <p className="mt-1 text-ecrin-purple-500">Wishlist partagée · réactions et commentaires</p>
        </div>
        {!locked && (
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setFormTitle("");
              setFormDesc("");
              setFormStatus("idee");
              setShowForm(true);
              setModalOpen(true);
            }}
            className="flex items-center gap-2 rounded-xl border border-ecrin-gold-500/30 bg-ecrin-gold-500 px-4 py-2.5 font-medium text-ecrin-dark transition hover:bg-ecrin-gold-400"
          >
            <Plus className="h-5 w-5" />
            Ajouter
          </button>
        )}
      </div>

      {locked && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-ecrin-gold-500/30 bg-ecrin-purple-950/80 px-4 py-3 text-ecrin-gold-400">
          <Lock className="h-5 w-5 shrink-0" />
          <p className="text-sm">
            Édition verrouillée (procédure Safe-Word). Privilégiez la discussion à deux. Déverrouillage automatique dans moins d&apos;1h.
          </p>
        </div>
      )}

      <Modal
        open={showForm && modalOpen && !locked}
        onClose={() => {
          setShowForm(false);
          setModalOpen(false);
        }}
        title={editingId ? "Modifier l'envie" : "Nouvelle envie"}
      >
        {showForm && !locked && (
          <div className="space-y-4">
            <label className="block text-sm font-medium text-ecrin-gold-400">Titre</label>
            <input
              value={formTitle}
              onChange={(e) => setFormTitle(e.target.value)}
              placeholder="Titre de l'idée"
              className="w-full rounded-lg border border-ecrin-purple-700 bg-ecrin-dark px-4 py-2 text-white placeholder-ecrin-purple-600"
            />
            <label className="block text-sm font-medium text-ecrin-gold-400">Description (optionnel)</label>
            <textarea
              value={formDesc}
              onChange={(e) => setFormDesc(e.target.value)}
              placeholder="Description..."
              rows={2}
              className="w-full rounded-lg border border-ecrin-purple-700 bg-ecrin-dark px-4 py-2 text-white placeholder-ecrin-purple-600"
            />
            <label className="block text-sm font-medium text-ecrin-gold-400">Statut</label>
            <select
              value={formStatus}
              onChange={(e) => setFormStatus(e.target.value as WishlistStatus)}
              className="w-full rounded-lg border border-ecrin-purple-700 bg-ecrin-dark px-4 py-2 text-white"
            >
              {(Object.entries(STATUS_LABELS) as [WishlistStatus, string][]).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
            <div className="flex gap-2 justify-end pt-2">
              <button
                type="button"
                onClick={() => setShowForm(false); setModalOpen(false);}
                className="rounded-lg border border-ecrin-purple-700 px-4 py-2 text-ecrin-purple-400"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={saveItem}
                className="rounded-lg bg-ecrin-gold-500 px-4 py-2 font-medium text-ecrin-dark hover:bg-ecrin-gold-400"
              >
                {editingId ? "Enregistrer" : "Créer"}
              </button>
            </div>
          </div>
        )}
      </Modal>

      <ul className="mt-8 space-y-4">
        {items.map((item) => (
          <li
            key={item.id}
            className="rounded-2xl border border-ecrin-gold-500/30 bg-gradient-to-br from-slate-950/40 to-ecrin-purple-950/60 p-5 shadow-ecrin"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                {item.authorId === currentUserId && !locked ? (
                  <select
                    value={item.status}
                    onChange={(e) => {
                      const list = getWishlist();
                      const i = list.find((x) => x.id === item.id);
                      if (i && i.authorId === currentUserId) {
                        i.status = e.target.value as WishlistStatus;
                        i.updatedAt = new Date().toISOString();
                        i.updatedBy = currentUserId;
                        setWishlist(list);
                        setItems(getWishlist());
                        sync.push();
                      }
                    }}
                    className="rounded-full bg-ecrin-purple-800 px-2.5 py-0.5 text-xs text-ecrin-gold-400 border border-ecrin-purple-700 focus:outline-none focus:ring-1 focus:ring-ecrin-gold-400"
                  >
                    {(Object.entries(STATUS_LABELS) as [WishlistStatus, string][]).map(([v, l]) => (
                      <option key={v} value={v}>{l}</option>
                    ))}
                  </select>
                ) : (
                  <span className="rounded-full bg-ecrin-purple-800 px-2.5 py-0.5 text-xs text-ecrin-gold-400">
                    {STATUS_LABELS[item.status]}
                  </span>
                )}
                <p className="mt-2 font-medium text-white">{item.title}</p>
                {item.description && (
                  <p className="mt-1 text-sm text-ecrin-purple-400">{item.description}</p>
                )}
                <p className="mt-2 text-xs text-ecrin-purple-600">
                  {authorNames[item.authorId]} · {formatDate(item.updatedAt)}
                  {(item.updatedBy != null) && (
                    <> · Modifié par {authorNames[item.updatedBy]}</>
                  )}
                </p>
              </div>
              {item.authorId === currentUserId && !locked && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(item.id);
                      setFormTitle(item.title);
                      setFormDesc(item.description ?? "");
                      setFormStatus(item.status);
                      setShowForm(true);
                      setModalOpen(true);
                    }}
                    className="rounded-lg p-2 text-ecrin-purple-500 hover:bg-ecrin-purple-800 hover:text-ecrin-gold-400"
                    title="Modifier"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteItem(item.id)}
                    className="rounded-lg p-2 text-ecrin-purple-500 hover:bg-ecrin-crimson/20 hover:text-red-400"
                    title="Supprimer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
            <div className="mt-4">
              <Reactions
                variant="wishlist"
                reactions={item.reactions}
                currentUserId={currentUserId}
                onToggle={(emoji) => toggleReaction(item.id, emoji)}
                authorNames={authorNames}
              />
            </div>
            <CommentList comments={item.comments} authorNames={authorNames} />
            {commentFor?.id === item.id ? (
              <div className="mt-3 flex gap-2">
                <input
                  value={commentFor.content}
                  onChange={(e) => setCommentFor({ ...commentFor, content: e.target.value })}
                  placeholder="Commentaire pour planifier..."
                  className="flex-1 rounded-lg border border-ecrin-purple-700 bg-ecrin-dark px-3 py-2 text-sm text-white"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") addComment(item.id, commentFor.content);
                  }}
                />
                <button
                  type="button"
                  onClick={() => addComment(item.id, commentFor.content)}
                  className="rounded-lg bg-ecrin-purple-700 px-3 py-2 text-sm text-white"
                >
                  Envoyer
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setCommentFor({ id: item.id, content: "" })}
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
}
