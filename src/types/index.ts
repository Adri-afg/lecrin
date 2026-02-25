/**
 * Types pour L'Écrin - Données chiffrées en base, jamais en clair.
 */

export type UserId = "A" | "B";

export type UserRole = "sadique" | "switch";

export interface User {
  id: UserId;
  name: string;
  role: UserRole;
  /** Affichage personnalisé (éditable par l'utilisateur) */
  displayName?: string;
  displayRole?: string;
  passwordSalt?: string;
  passwordHash: string;
}

/** Mood actuel par utilisateur ; les libellés sont dynamiques (liste gérée par utilisateur). */
export interface Mood {
  userId: UserId;
  label: string;
  updatedAt: string;
  /** Dernier utilisateur ayant modifié (pour affichage "Modifié par") */
  updatedBy?: UserId;
}

// Boîte à Fantasmes : ⛓️ Prêt, 🔥 Excité, 💜 Adore, 💬 Discuter
export type ReactionEmoji = "⛓️" | "🔥" | "💜" | "💬";

export type WishlistStatus = "idee" | "valide" | "fait";

export interface WishlistItem {
  id: string;
  authorId: UserId;
  title: string;
  description?: string;
  status: WishlistStatus;
  createdAt: string;
  updatedAt: string;
  /** Dernier utilisateur ayant modifié (pour affichage "Modifié par") */
  updatedBy?: UserId;
  reactions: { userId: UserId; emoji: ReactionEmoji }[];
  comments: CommentEntry[];
}

export interface CommentEntry {
  id: string;
  authorId: UserId;
  content: string;
  createdAt: string;
}

export interface EnviePost {
  id: string;
  authorId: UserId;
  title: string;
  content: string;
  status: WishlistStatus;
  createdAt: string;
  updatedAt: string;
  /** Dernier utilisateur ayant modifié (pour affichage "Modifié par") */
  updatedBy?: UserId;
  reactions: { userId: UserId; emoji: ReactionEmoji }[];
  comments: CommentEntry[];
}

// Journal : une session peut avoir plusieurs débriefs (un par utilisateur)
export interface SessionJournalEntry {
  id: string;
  sessionId: string; // regroupe les débriefs d'une même session
  authorId: UserId;
  sessionDate: string; // ISO date (YYYY-MM-DD)
  activityType: string; // type d'activité
  intensity: number;
  liked: string;
  toImprove: string;
  createdAt: string;
  updatedAt?: string;
  /** Dernier utilisateur ayant modifié (pour affichage "Modifié par") */
  updatedBy?: UserId;
  reactions: { userId: UserId; emoji: ReactionEmoji }[];
  comments: CommentEntry[];
}

export type PostType = "envie" | "wishlist" | "journal";

export interface SafeWordConfig {
  word: string;
  instructions: string; // consignes urgence
  aftercare?: string; // consignes aftercare (eau, couverture, contact visuel)
  updatedAt: string;
}
