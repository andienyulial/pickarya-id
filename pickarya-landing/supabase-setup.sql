-- ===== Tabel pendaftar info terbaru Pickarya =====
-- Jalankan sekali di Supabase: SQL Editor → New query → tempel semua → Run.

create table if not exists public.subscribers (
  id          uuid primary key default gen_random_uuid(),
  nama        text not null check (char_length(nama) between 1 and 60),
  email       text not null unique check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  peran       text not null default 'buyer' check (peran in ('buyer', 'artist', 'keduanya')),
  minat       text not null default 'semua' check (minat in ('semua', 'ilustrasi', 'poster', 'ppt', 'animasi')),
  setuju      boolean not null default true,
  created_at  timestamptz not null default now()
);

-- Keamanan: aktifkan Row Level Security
alter table public.subscribers enable row level security;

-- Pengunjung website (anon) HANYA boleh menambah data, tidak bisa melihat/mengubah/menghapus data orang lain.
drop policy if exists "website boleh daftar" on public.subscribers;
create policy "website boleh daftar"
  on public.subscribers for insert
  to anon
  with check (setuju = true);

grant insert on public.subscribers to anon;
