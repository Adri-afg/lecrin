"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useSync } from "@/contexts/SyncContext";
import { getEnvies, setEnvies } from "@/lib/store";
import { generateId, formatDate } from "@/lib/utils";
import { Reactions } from "@/components/Reactions";
import { CommentList } from "@/components/CommentList";
import { Modal } from "@/components/ui/Modal";
import type { EnviePost, UserId, ReactionEmoji, CommentEntry, WishlistStatus } from "@/types";

const STATUS_LABELS: Record<WishlistStatus, string> = {
  idee: "Idée",
  valide: "Validé",
  fait: "Fait",
};

export default function EnviesPage() {
  const router = useRouter();
  const { currentUserId, isReady } = useAuth();
  const sync = useSync();
  const [posts, setPosts] = useState<EnviePost[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formTitle, setFormTitle] = useState("");
  const [formContent, setFormContent] = useState("");
  const [formStatus, setFormStatus] = useState<WishlistStatus>("idee");
  const [commentFor, setCommentFor] = useState<{ id: string; content: string } | null>(null);

  useEffect(() => {
    if (!isReady || !currentUserId) {
      if (isReady && !currentUserId) router.replace("/");
      return;
    }
    sync.markEnviesSeen();
    setPosts(getEnvies());
  }, [currentUserId, isReady, router, sync.lastSyncAt]);

  const savePost = () => {
    if (!formTitle.trim() || !currentUserId) return;
    const list = getEnvies();
    const now = new Date().toISOString();
    if (editingId) {
      const idx = list.findIndex((p) => p.id === editingId);
      if (idx === -1 || list[idx].authorId !== currentUserId) return;
      list[idx] = {
        ...list[idx],
        title: formTitle.trim(),
        content: formContent.trim(),
        status: formStatus,
        updatedAt: now,
        updatedBy: currentUserId,
      };
    } else {
      list.push({
        id: generateId(),
        authorId: currentUserId,
        title: formTitle.trim(),
        content: formContent.trim(),
        status: formStatus,
        createdAt: now,
        updatedAt: now,
        updatedBy: currentUserId,
        reactions: [],
        comments: [],
      });
    }
    setEnvies(list);
    setPosts(getEnvies());
    setFormTitle("");
    setFormContent("");
    setFormStatus("idee");
    setEditingId(null);
    setShowForm(false);
    setModalOpen(false);
    sync.push();
  };

  const deletePost = (id: string) => {
    const list = getEnvies().filter((p) => p.id !== id);
    const post = posts.find((p) => p.id === id);
    if (post && post.authorId !== currentUserId) return;
    setEnvies(list);
    setPosts(list);
    setEditingId(null);
    sync.push();
  };

  const toggleReaction = (postId: string, emoji: ReactionEmoji) => {
    if (!currentUserId) return;
    const list = getEnvies();
    const post = list.find((p) => p.id === postId);
    if (!post) return;
    const existing = post.reactions.findIndex((r) => r.userId === currentUserId && r.emoji === emoji);
    let reactions = [...post.reactions];
    if (existing >= 0) reactions = reactions.filter((_, i) => i !== existing);
    else reactions.push({ userId: currentUserId, emoji });
    post.reactions = reactions;
    setEnvies(list);
    setPosts(getEnvies());
    sync.push();
  };

  const addComment = (postId: string, content: string) => {
    if (!currentUserId || !content.trim()) return;
    const list = getEnvies();
    const post = list.find((p) => p.id === postId);
    if (!post) return;
    const comment: CommentEntry = {
      id: generateId(),
      authorId: currentUserId,
      content: content.trim(),
      createdAt: new Date().toISOString(),
    };
    post.comments = [...post.comments, comment];
    setEnvies(list);
    setPosts(getEnvies());
    setCommentFor(null);
    sync.push();
  };

  const authorNames: Record<UserId, string> = { A: "Elle", B: "Lui" };
  if (!currentUserId) return null;

  const content = (
    <div className="mx-auto max-w-4xl">
      {sync.hasNewEnvies && (
        <div className="mb-4 rounded-lg border border-ecrin-purple-500/50 bg-ecrin-purple-900/40 px-4 py-2 text-sm text-ecrin-gold-400/90 shadow-[0_0_12px_rgba(157,109,232,0.15)]">
          Nouvelle activité sur les Envies
        </div>
      )}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-ecrin-gold-400">Envies</h1>
          <p className="mt-1 text-ecrin-purple-500">Partage d&apos;envies et de notes</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingId(null);
            setFormTitle("");
            setFormContent("");
            setFormStatus("idee");
            setShowForm(true);
            setModalOpen(true);
          }}
          className="flex items-center gap-2 rounded-xl border border-ecrin-gold-500/30 bg-ecrin-gold-500 px-4 py-2.5 font-medium text-ecrin-dark transition hover:bg-ecrin-gold-400"
        >
          <Plus className="h-5 w-5" />
          Nouvelle envie
        </button>
      </div>

      <Modal
        open={modalOpen && showForm}
        onClose={() => {
          setShowForm(false);
          setModalOpen(false);
        }}
        title={editingId ? "Modifier l'envie" : "Nouvelle envie"}
      >
        <div className="space-y-4">
          <label className="block text-sm font-medium text-ecrin-gold-400">Titre</label>
          <input
            value={formTitle}
            onChange={(e) => setFormTitle(e.target.value)}
            placeholder="Titre"
            className="w-full rounded-lg border border-ecrin-purple-700 bg-ecrin-dark px-4 py-2 text-white placeholder-ecrin-purple-600"
          />
          <label className="block text-sm font-medium text-ecrin-gold-400">Contenu</label>
          <textarea
            value={formContent}
            onChange={(e) => setFormContent(e.target.value)}
            placeholder="Contenu..."
            rows={4}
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
              onClick={savePost}
              className="rounded-lg bg-ecrin-gold-500 px-4 py-2 font-medium text-ecrin-dark hover:bg-ecrin-gold-400"
            >
              {editingId ? "Enregistrer" : "Publier"}
            </button>
          </div>
        </div>
      </Modal>

      <ul className="mt-8 space-y-4">
        {posts.map((post) => (
          <li
            key={post.id}
            className="rounded-2xl border border-ecrin-gold-500/30 bg-gradient-to-br from-slate-950/40 to-ecrin-purple-950/60 p-5 shadow-ecrin"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                {post.authorId === currentUserId ? (
                  <select
                    value={post.status}
                    onChange={(e) => {
                      const list = getEnvies();
                      const p = list.find((x) => x.id === post.id);
                      if (p && p.authorId === currentUserId) {
                        p.status = e.target.value as WishlistStatus;
                        p.updatedAt = new Date().toISOString();
                        p.updatedBy = currentUserId;
                        setEnvies(list);
                        setPosts(getEnvies());
                        sync.push();
                      }
                    }}
                    className="rounded-full bg-ecrin-purple-800 px-2.5 py-0.5 text-xs text-ecrin-gold-400 border border-ecrin-purple-700 focus:outline-none focus:ring-1 focus:ring-ecrin-gold-400 mb-2"
                  >
                    {(Object.entries(STATUS_LABELS) as [WishlistStatus, string][]).map(([v, l]) => (
                      <option key={v} value={v}>{l}</option>
                    ))}
                  </select>
                ) : (
                  <span className="inline-block rounded-full bg-ecrin-purple-800 px-2.5 py-0.5 text-xs text-ecrin-gold-400 mb-2">
                    {STATUS_LABELS[post.status]}
                  </span>
                )}
                <p className="font-medium text-white">{post.title}</p>
                {post.content && (
                  <p className="mt-2 whitespace-pre-wrap text-ecrin-purple-400">{post.content}</p>
                )}
                <p className="mt-2 text-xs text-ecrin-purple-600">
                  {authorNames[post.authorId]} · {formatDate(post.updatedAt)}
                  {post.updatedBy != null && (
                    <> · Modifié par {authorNames[post.updatedBy]}</>
                  )}
                </p>
              </div>
              {post.authorId === currentUserId && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(post.id);
                      setFormTitle(post.title);
                      setFormContent(post.content);
                      setFormStatus(post.status);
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
                    onClick={() => deletePost(post.id)}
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
                reactions={post.reactions}
                currentUserId={currentUserId}
                onToggle={(emoji) => toggleReaction(post.id, emoji)}
              />
            </div>
            <CommentList comments={post.comments} authorNames={authorNames} />
            {commentFor?.id === post.id ? (
              <div className="mt-3 flex gap-2">
                <input
                  value={commentFor.content}
                  onChange={(e) => setCommentFor({ ...commentFor, content: e.target.value })}
                  placeholder="Commentaire..."
                  className="flex-1 rounded-lg border border-ecrin-purple-700 bg-ecrin-dark px-3 py-2 text-sm text-white"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") addComment(post.id, commentFor.content);
                  }}
                />
                <button
                  type="button"
                  onClick={() => addComment(post.id, commentFor.content)}
                  className="rounded-lg bg-ecrin-purple-700 px-3 py-2 text-sm text-white"
                >
                  Envoyer
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setCommentFor({ id: post.id, content: "" })}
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
  return content;
}
