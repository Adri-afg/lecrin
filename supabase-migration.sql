-- L'Écrin — Table de synchronisation par salle (room).
-- Exécuter dans l’éditeur SQL Supabase (Dashboard > SQL Editor).

create table if not exists public.rooms (
  room_id text primary key,
  payload_encrypted text,
  updated_at bigint not null default 0
);

-- Realtime : activer les changements sur cette table pour la sync instantanée.
-- Dans Dashboard Supabase : Database > Replication > ajouter "rooms" à la publication.

alter publication supabase_realtime add table public.rooms;

-- RLS (optionnel) : restreindre l’accès si besoin.
-- alter table public.rooms enable row level security;
