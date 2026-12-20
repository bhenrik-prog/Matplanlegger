-- Matplanlegger: tabeller for push-varsler. Lim inn i SQL Editor i Supabase og trykk Run.
-- Ingen policyer: bare Edge Function-en "varsle" (med tjenestenøkkelen) kan lese og skrive her.
create table if not exists public.push_subs (
  endpoint text primary key,
  user_id uuid not null,
  email text,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now()
);
create table if not exists public.push_config (
  id integer primary key default 1,
  vapid jsonb not null
);
alter table public.push_subs enable row level security;
alter table public.push_config enable row level security;
