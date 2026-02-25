/**
 * Synchronisation collaborative : push/pull des données (chiffrées) vers l'API.
 * Seul le client déchiffre ; le serveur stocke des blobs opaques.
 */

const SYNC_KEYS = [
  "ecrin_moods",
  "ecrin_mood_options_A",
  "ecrin_mood_options_B",
  "ecrin_wishlist",
  "ecrin_envies",
  "ecrin_journal",
  "ecrin_safeword",
  "ecrin_users",
  "ecrin_wishlist_lock_until",
  "ecrin_panic_triggered_at",
] as const;

const SYNC_INTERVAL_MS = 3000;
const LAST_SERVER_AT = "ecrin_last_server_at";
const LAST_VISITED_WISHLIST = "ecrin_last_visited_wishlist";
const LAST_VISITED_ENVIES = "ecrin_last_visited_envies";
const LAST_VISITED_JOURNAL = "ecrin_last_visited_journal";

let roomId: string | null = null;
let pollTimer: ReturnType<typeof setInterval> | null = null;
let realtimeChannel: { unsubscribe: () => void } | null = null;
let onRemoteUpdate: (() => void) | null = null;

export function initSync(rid: string): void {
  roomId = rid;
}

export function setSyncListener(cb: () => void): void {
  onRemoteUpdate = cb;
}

function getPayload(): Record<string, string> {
  if (typeof window === "undefined") return {};
  const out: Record<string, string> = {};
  for (const key of SYNC_KEYS) {
    const v = localStorage.getItem(key);
    if (v != null) out[key] = v;
  }
  return out;
}

function applyPayload(payload: Record<string, string>): void {
  if (typeof window === "undefined") return;
  for (const [key, value] of Object.entries(payload)) {
    if (SYNC_KEYS.includes(key as (typeof SYNC_KEYS)[number])) {
      localStorage.setItem(key, value);
    }
  }
}

export async function pushToServer(): Promise<boolean> {
  if (!roomId) return false;
  try {
    const res = await fetch(`/api/sync?roomId=${encodeURIComponent(roomId)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ payload: getPayload() }),
    });
    if (!res.ok) return false;
    const data = await res.json();
    if (data.updatedAt) localStorage.setItem(LAST_SERVER_AT, String(data.updatedAt));
    return true;
  } catch {
    return false;
  }
}

export async function pullFromServer(): Promise<{ updatedAt: number; hasNew: boolean }> {
  if (!roomId) return { updatedAt: 0, hasNew: false };
  const lastAt = Number(localStorage.getItem(LAST_SERVER_AT) || 0);
  try {
    const res = await fetch(`/api/sync?roomId=${encodeURIComponent(roomId)}`);
    if (!res.ok) return { updatedAt: lastAt, hasNew: false };
    const data = await res.json();
    const serverAt = Number(data.updatedAt || 0);
    if (serverAt <= lastAt) return { updatedAt: lastAt, hasNew: false };
    applyPayload(data.payload || {});
    localStorage.setItem(LAST_SERVER_AT, String(serverAt));
    onRemoteUpdate?.();
    const lastW = Number(localStorage.getItem(LAST_VISITED_WISHLIST) || 0);
    const lastE = Number(localStorage.getItem(LAST_VISITED_ENVIES) || 0);
    const lastJ = Number(localStorage.getItem(LAST_VISITED_JOURNAL) || 0);
    const hasNew = serverAt > Math.max(lastW, lastE, lastJ);
    return { updatedAt: serverAt, hasNew };
  } catch {
    return { updatedAt: lastAt, hasNew: false };
  }
}

export function startPolling(): void {
  if (pollTimer) return;
  pullFromServer();
  pollTimer = setInterval(() => pullFromServer(), SYNC_INTERVAL_MS);
}

export function stopPolling(): void {
  if (pollTimer) {
    clearInterval(pollTimer);
    pollTimer = null;
  }
  if (realtimeChannel) {
    realtimeChannel.unsubscribe();
    realtimeChannel = null;
  }
  roomId = null;
}

/** Abonne au canal Realtime Supabase pour mise à jour instantanée (si configuré). */
export function startRealtime(): void {
  if (!roomId || typeof window === "undefined") return;
  import("@/lib/supabase-browser").then(({ getSupabaseBrowser, hasSupabaseRealtime }) => {
    if (!hasSupabaseRealtime()) return;
    const supabase = getSupabaseBrowser();
    if (!supabase) return;
    realtimeChannel?.unsubscribe();
    const channel = supabase
      .channel(`room:${roomId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "rooms", filter: `room_id=eq.${roomId}` },
        () => {
          pullFromServer();
        }
      )
      .subscribe();
    realtimeChannel = { unsubscribe: () => supabase.removeChannel(channel) };
  }).catch(() => {});
}

export function markVisitedWishlist(): void {
  const at = localStorage.getItem(LAST_SERVER_AT) || String(Date.now());
  localStorage.setItem(LAST_VISITED_WISHLIST, at);
}

export function markVisitedEnvies(): void {
  const at = localStorage.getItem(LAST_SERVER_AT) || String(Date.now());
  localStorage.setItem(LAST_VISITED_ENVIES, at);
}

export function markVisitedJournal(): void {
  const at = localStorage.getItem(LAST_SERVER_AT) || String(Date.now());
  localStorage.setItem(LAST_VISITED_JOURNAL, at);
}

export function hasNewInWishlist(): boolean {
  const lastAt = Number(localStorage.getItem(LAST_SERVER_AT) || 0);
  const lastW = Number(localStorage.getItem(LAST_VISITED_WISHLIST) || 0);
  return lastAt > lastW;
}

export function hasNewInEnvies(): boolean {
  const lastAt = Number(localStorage.getItem(LAST_SERVER_AT) || 0);
  const lastE = Number(localStorage.getItem(LAST_VISITED_ENVIES) || 0);
  return lastAt > lastE;
}

export function hasNewInJournal(): boolean {
  const lastAt = Number(localStorage.getItem(LAST_SERVER_AT) || 0);
  const lastJ = Number(localStorage.getItem(LAST_VISITED_JOURNAL) || 0);
  return lastAt > lastJ;
}
