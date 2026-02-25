/**
 * API de synchronisation collaborative.
 * - Données déjà chiffrées côté client (clé dérivée du mot de passe).
 * - Serveur chiffre une couche supplémentaire avec SECRET_KEY avant stockage (at-rest).
 * - Backend : Supabase si configuré, sinon store en mémoire.
 */

import { NextRequest, NextResponse } from "next/server";
import { hasSupabase, getSupabaseAdmin } from "@/lib/supabase-server";
import { encryptServer, decryptServer, hasSecretKey } from "@/lib/encrypt-server";

type RoomPayload = { updatedAt: number; payload: Record<string, string> };

const memoryStore = new Map<string, RoomPayload>();

export async function GET(request: NextRequest) {
  const roomId = request.nextUrl.searchParams.get("roomId");
  if (!roomId || roomId.length < 16) {
    return NextResponse.json({ error: "roomId required" }, { status: 400 });
  }

  if (hasSupabase()) {
    const supabase = getSupabaseAdmin();
    if (supabase) {
      try {
        const { data, error } = await (supabase as { from: (t: string) => { select: (s: string) => { eq: (c: string, v: string) => { single: () => Promise<{ data: { payload_encrypted?: string; updated_at?: number } | null; error: { code?: string } }> } } } } })
          .from("rooms")
          .select("payload_encrypted, updated_at")
          .eq("room_id", roomId)
          .single();
        if (error && error.code !== "PGRST116") {
          console.error("[sync GET]", error);
          return NextResponse.json({ error: "Database error" }, { status: 500 });
        }
        if (!data?.payload_encrypted) {
          return NextResponse.json({ updatedAt: 0, payload: {} });
        }
        const raw = hasSecretKey() ? decryptServer(data.payload_encrypted) : data.payload_encrypted;
        let payload: Record<string, string> = {};
        try {
          payload = typeof raw === "string" ? JSON.parse(raw) : raw;
        } catch {
          payload = {};
        }
        const updatedAt = Number(data.updated_at) || 0;
        return NextResponse.json({ updatedAt, payload });
      } catch (e) {
        console.error("[sync GET]", e);
        return NextResponse.json({ error: "Server error" }, { status: 500 });
      }
    }
  }

  const data = memoryStore.get(roomId);
  if (!data) return NextResponse.json({ updatedAt: 0, payload: {} });
  return NextResponse.json({ updatedAt: data.updatedAt, payload: data.payload });
}

export async function POST(request: NextRequest) {
  const roomId = request.nextUrl.searchParams.get("roomId");
  if (!roomId || roomId.length < 16) {
    return NextResponse.json({ error: "roomId required" }, { status: 400 });
  }
  let body: { payload?: Record<string, string> };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const payload = body.payload ?? {};
  const updatedAt = Date.now();

  if (hasSupabase()) {
    const supabase = getSupabaseAdmin();
    if (supabase) {
      try {
        const sb = supabase as { from: (t: string) => { select: (s: string) => { eq: (c: string, v: string) => { single: () => Promise<{ data: { payload_encrypted?: string } | null }> } }; upsert: (r: object, o: object) => Promise<{ error?: { message: string } }> } };
        const { data: existing } = await sb.from("rooms").select("payload_encrypted").eq("room_id", roomId).single();
        let merged: Record<string, string> = payload;
        if (existing?.payload_encrypted) {
          const dec = hasSecretKey() ? decryptServer(existing.payload_encrypted) : existing.payload_encrypted;
          try {
            const prev = typeof dec === "string" ? JSON.parse(dec) : dec;
            merged = { ...prev, ...payload };
          } catch {
            merged = payload;
          }
        }
        const payloadEncrypted = hasSecretKey()
          ? encryptServer(JSON.stringify(merged))
          : JSON.stringify(merged);
        const { error } = await sb.from("rooms").upsert(
          { room_id: roomId, payload_encrypted: payloadEncrypted, updated_at: updatedAt },
          { onConflict: "room_id" }
        );
        if (error) {
          console.error("[sync POST]", error);
          return NextResponse.json({ error: "Database error" }, { status: 500 });
        }
        return NextResponse.json({ ok: true, updatedAt });
      } catch (e) {
        console.error("[sync POST]", e);
        return NextResponse.json({ error: "Server error" }, { status: 500 });
      }
    }
  }

  const existing = memoryStore.get(roomId);
  const merged = existing ? { ...existing.payload, ...payload } : payload;
  memoryStore.set(roomId, { updatedAt, payload: merged });
  return NextResponse.json({ ok: true, updatedAt });
}
