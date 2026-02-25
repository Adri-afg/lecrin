/**
 * Client Supabase côté serveur (API routes) — optionnel.
 * Si @supabase/supabase-js n'est pas installé, la sync utilise le store en mémoire.
 */

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export function hasSupabase(): boolean {
  return Boolean(url && serviceKey);
}

export function getSupabaseAdmin(): unknown {
  if (!url || !serviceKey) return null;
  try {
    // require au runtime (serveur uniquement) — évite l'erreur de build si le package est absent
    const { createClient } = require("@supabase/supabase-js");
    return createClient(url, serviceKey, { auth: { persistSession: false } });
  } catch {
    return null;
  }
}
