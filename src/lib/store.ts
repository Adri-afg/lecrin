/**
 * Store LocalStorage avec chiffrement AES pour toutes les données textuelles sensibles.
 * Les IDs et métadonnées non sensibles peuvent rester en clair pour le tri/filtrage.
 */

import { encrypt, decrypt, decryptObject } from "./crypto";
import type {
  UserId,
  Mood,
  WishlistItem,
  EnviePost,
  SessionJournalEntry,
  SafeWordConfig,
  CommentEntry,
  ReactionEmoji,
} from "@/types";

const PREFIX = "ecrin_";
const KEYS = {
  USERS: PREFIX + "users",
  MOODS: PREFIX + "moods",
  MOOD_OPTIONS: PREFIX + "mood_options",
  WISHLIST: PREFIX + "wishlist",
  WISHLIST_LOCK: PREFIX + "wishlist_lock_until",
  ENVIES: PREFIX + "envies",
  JOURNAL: PREFIX + "journal",
  SAFEWORD: PREFIX + "safeword",
} as const;

// Données sensibles stockées chiffrées : title, content, description, liked, toImprove, comments[].content, safeword word/instructions

function getEncrypted<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(key);
  if (!raw) return [];
  const dec = decrypt(raw);
  if (!dec) return [];
  try {
    return JSON.parse(dec) as T[];
  } catch {
    return [];
  }
}

function setEncrypted(key: string, data: unknown): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, encrypt(JSON.stringify(data)));
}

// ——— Moods (pas de texte sensible, juste label)
export function getMoods(): Mood[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(KEYS.MOODS);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as Mood[];
  } catch {
    return [];
  }
}

export function setMoods(moods: Mood[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEYS.MOODS, JSON.stringify(moods));
}

// ——— Options de mood par utilisateur (liste éditable, chiffrée)
function getMoodOptionsKey(userId: UserId): string {
  return KEYS.MOOD_OPTIONS + "_" + userId;
}

export function getMoodOptions(userId: UserId): string[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(getMoodOptionsKey(userId));
  if (!raw) return [];
  const dec = decrypt(raw);
  if (!dec) return [];
  try {
    return JSON.parse(dec) as string[];
  } catch {
    return [];
  }
}

export function setMoodOptions(userId: UserId, options: string[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(getMoodOptionsKey(userId), encrypt(JSON.stringify(options)));
}

// ——— Wishlist (title, description, comments chiffrés dans un blob par item)
interface WishlistStored {
  id: string;
  authorId: UserId;
  titleEnc: string;
  descriptionEnc: string;
  status: WishlistItem["status"];
  createdAt: string;
  updatedAt: string;
  reactions: { userId: UserId; emoji: ReactionEmoji }[];
  commentsEnc: string; // JSON.stringify(comments) chiffré
}

function normalizeStatus(s: string): "idee" | "valide" | "fait" {
  if (s === "planifie" || s === "valide") return "valide";
  if (s === "realise" || s === "fait") return "fait";
  return "idee";
}

export function getWishlist(): WishlistItem[] {
  const raw = getEncrypted<WishlistStored>(KEYS.WISHLIST);
  return raw.map((s) => ({
    id: s.id,
    authorId: s.authorId,
    title: decrypt(s.titleEnc),
    description: s.descriptionEnc ? decrypt(s.descriptionEnc) : undefined,
    status: normalizeStatus(s.status),
    createdAt: s.createdAt,
    updatedAt: s.updatedAt,
    reactions: s.reactions,
    comments: s.commentsEnc ? (decryptObject<CommentEntry[]>(s.commentsEnc) ?? []) : [],
  }));
}

export function setWishlist(items: WishlistItem[]): void {
  const toStore: WishlistStored[] = items.map((i) => ({
    id: i.id,
    authorId: i.authorId,
    titleEnc: encrypt(i.title),
    descriptionEnc: i.description ? encrypt(i.description) : "",
    status: i.status,
    createdAt: i.createdAt,
    updatedAt: i.updatedAt,
    reactions: i.reactions,
    commentsEnc: encrypt(JSON.stringify(i.comments)),
  }));
  setEncrypted(KEYS.WISHLIST, toStore);
}

// ——— Envies (posts type "envie")
interface EnvieStored {
  id: string;
  authorId: UserId;
  titleEnc: string;
  contentEnc: string;
  status?: string;
  createdAt: string;
  updatedAt: string;
  reactions: { userId: UserId; emoji: ReactionEmoji }[];
  commentsEnc: string;
}

export function getEnvies(): EnviePost[] {
  const raw = getEncrypted<EnvieStored>(KEYS.ENVIES);
  return raw.map((s) => ({
    id: s.id,
    authorId: s.authorId,
    title: decrypt(s.titleEnc),
    content: decrypt(s.contentEnc),
    status: s.status ? normalizeStatus(s.status) : "idee",
    createdAt: s.createdAt,
    updatedAt: s.updatedAt,
    reactions: s.reactions,
    comments: s.commentsEnc ? (decryptObject<CommentEntry[]>(s.commentsEnc) ?? []) : [],
  }));
}

export function setEnvies(items: EnviePost[]): void {
  const toStore: EnvieStored[] = items.map((i) => ({
    id: i.id,
    authorId: i.authorId,
    titleEnc: encrypt(i.title),
    contentEnc: encrypt(i.content),
    status: i.status,
    createdAt: i.createdAt,
    updatedAt: i.updatedAt,
    reactions: i.reactions,
    commentsEnc: encrypt(JSON.stringify(i.comments)),
  }));
  setEncrypted(KEYS.ENVIES, toStore);
}

// ——— Journal de session (sessionId, sessionDate, activityType pour débriefs groupés)
interface JournalStored {
  id: string;
  sessionId?: string;
  authorId: UserId;
  sessionDate?: string;
  activityType?: string;
  intensity: number;
  likedEnc: string;
  toImproveEnc: string;
  createdAt: string;
  reactions: { userId: UserId; emoji: ReactionEmoji }[];
  commentsEnc: string;
}

export function getJournal(): SessionJournalEntry[] {
  const raw = getEncrypted<JournalStored>(KEYS.JOURNAL);
  return raw.map((s) => ({
    id: s.id,
    sessionId: s.sessionId ?? s.id,
    authorId: s.authorId,
    sessionDate: s.sessionDate ?? s.createdAt?.slice(0, 10) ?? "",
    activityType: s.activityType ?? "",
    intensity: s.intensity,
    liked: decrypt(s.likedEnc),
    toImprove: decrypt(s.toImproveEnc),
    createdAt: s.createdAt,
    reactions: s.reactions,
    comments: s.commentsEnc ? (decryptObject<CommentEntry[]>(s.commentsEnc) ?? []) : [],
  }));
}

export function setJournal(items: SessionJournalEntry[]): void {
  const toStore: JournalStored[] = items.map((i) => ({
    id: i.id,
    sessionId: i.sessionId,
    authorId: i.authorId,
    sessionDate: i.sessionDate,
    activityType: i.activityType,
    intensity: i.intensity,
    likedEnc: encrypt(i.liked),
    toImproveEnc: encrypt(i.toImprove),
    createdAt: i.createdAt,
    reactions: i.reactions,
    commentsEnc: encrypt(JSON.stringify(i.comments)),
  }));
  setEncrypted(KEYS.JOURNAL, toStore);
}

// ——— Verrouillage Wishlist (panic button : 1h)
export function getWishlistLockUntil(): number | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(KEYS.WISHLIST_LOCK);
  if (!raw) return null;
  const t = parseInt(raw, 10);
  return isNaN(t) ? null : t;
}

export function setWishlistLockUntil(timestamp: number): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEYS.WISHLIST_LOCK, String(timestamp));
}

export function isWishlistLocked(): boolean {
  const until = getWishlistLockUntil();
  return until != null && Date.now() < until;
}

// ——— SafeWord (tout chiffré) + aftercare
interface SafeWordStored {
  wordEnc: string;
  instructionsEnc: string;
  aftercareEnc?: string;
  updatedAt: string;
}

export function getSafeWord(): SafeWordConfig | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(KEYS.SAFEWORD);
  if (!raw) return null;
  const dec = decrypt(raw);
  if (!dec) return null;
  try {
    const s = JSON.parse(dec) as SafeWordStored;
    return {
      word: s.wordEnc ? decrypt(s.wordEnc) : "",
      instructions: s.instructionsEnc ? decrypt(s.instructionsEnc) : "",
      aftercare: s.aftercareEnc ? decrypt(s.aftercareEnc) : undefined,
      updatedAt: s.updatedAt,
    };
  } catch {
    return null;
  }
}

export function setSafeWord(config: SafeWordConfig): void {
  if (typeof window === "undefined") return;
  const s: SafeWordStored = {
    wordEnc: encrypt(config.word),
    instructionsEnc: encrypt(config.instructions),
    aftercareEnc: config.aftercare != null ? encrypt(config.aftercare) : undefined,
    updatedAt: config.updatedAt,
  };
  localStorage.setItem(KEYS.SAFEWORD, encrypt(JSON.stringify(s)));
}

// ——— Users (pour auth, password hash seulement)
import type { User } from "@/types";

export function getUsers(): User[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(KEYS.USERS);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as User[];
  } catch {
    return [];
  }
}

export function setUsers(users: User[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEYS.USERS, JSON.stringify(users));
}

/** Met à jour l'affichage (displayName, displayRole) d'un utilisateur. */
export function updateUserDisplay(
  userId: UserId,
  data: { displayName?: string; displayRole?: string }
): void {
  const users = getUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) return;
  users[idx] = { ...users[idx], ...data };
  setUsers(users);
}
