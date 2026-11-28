-- ═══════════════════════════════════════════════════════════
--  Lunita · Esquema de Supabase
--  Ejecuta este archivo en: Supabase → SQL Editor → New query
--  Después ejecuta supabase/seed.sql para cargar los cuentos.
--  Se puede ejecutar varias veces sin romper nada.
-- ═══════════════════════════════════════════════════════════

-- ── Cuentos ────────────────────────────────────────────────
create table if not exists public.stories (
  slug        text primary key,
  title       text not null,
  author      text default 'Lunita',
  summary     text,
  category    text not null default 'Clásicos',
  age_min     int  not null default 3,
  age_max     int  not null default 8,
  minutes     int  not null default 5,
  emoji       text not null default '📖',
  color       text not null default '#7b84e3',
  -- Array JSON de párrafos. Sonidos con {clave} tras la palabra: "sopló {viento} fuerte"
  content     jsonb not null default '[]'::jsonb,
  published   boolean not null default true,
  sort_order  int not null default 100,
  created_at  timestamptz not null default now()
);

alter table public.stories enable row level security;
drop policy if exists "Cuentos publicados visibles para todos" on public.stories;
create policy "Cuentos publicados visibles para todos"
  on public.stories for select
  using (published = true);
-- (Sin políticas de escritura: los cuentos se editan desde el panel de Supabase.)

-- ── Favoritos ──────────────────────────────────────────────
create table if not exists public.favorites (
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  story_slug  text not null,
  created_at  timestamptz not null default now(),
  primary key (user_id, story_slug)
);

alter table public.favorites enable row level security;
drop policy if exists "Cada usuario gestiona sus favoritos" on public.favorites;
create policy "Cada usuario gestiona sus favoritos"
  on public.favorites for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- ── Progreso de lectura ────────────────────────────────────
create table if not exists public.reading_progress (
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  story_slug  text not null,
  position    int  not null default 0,     -- índice de palabra
  percent     int  not null default 0,
  completed   boolean not null default false,
  updated_at  timestamptz not null default now(),
  primary key (user_id, story_slug)
);

alter table public.reading_progress enable row level security;
drop policy if exists "Cada usuario gestiona su progreso" on public.reading_progress;
create policy "Cada usuario gestiona su progreso"
  on public.reading_progress for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- ── Sonidos personalizados (opcional) ──────────────────────
-- Si una clave tiene url, la app reproduce ese archivo en vez del sonido sintetizado.
create table if not exists public.sounds (
  key   text primary key,      -- trueno, lluvia, viento, pajaros, ...
  name  text,
  url   text                   -- p. ej. URL pública del bucket "sonidos"
);

alter table public.sounds enable row level security;
drop policy if exists "Sonidos visibles para todos" on public.sounds;
create policy "Sonidos visibles para todos"
  on public.sounds for select using (true);

-- Bucket público para subir tus propios audios (mp3/ogg)
insert into storage.buckets (id, name, public)
values ('sonidos', 'sonidos', true)
on conflict (id) do nothing;
