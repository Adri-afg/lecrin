/**
 * Client Supabase pour le navigateur (Realtime) — optionnel.
 * En l'état, Realtime est désactivé ; la sync se fait par polling (toutes les 3 s).
 * Pour activer Realtime : npm install @supabase/supabase-js puis remettre l'import createClient dans ce fichier.
 */

const url = typeof process !== "undefined" ? process.env.NEXT_PUBLIC_SUPABASE_URL : undefined;
const anonKey = typeof process !== "undefined" ? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY : undefined;

export function getSupabaseBrowser(): null {
  return null;
}

export function hasSupabaseRealtime(): boolean {
  return Boolean(typeof window !== "undefined" && url && anonKey);
}
