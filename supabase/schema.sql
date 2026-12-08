-- CLICKME Stage 4: private cloud gallery
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  full_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.albums (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null default 'My memories' check (char_length(name) between 1 and 80),
  description text,
  visibility text not null default 'private' check (visibility in ('private','public','unlisted')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  album_id uuid references public.albums(id) on delete set null,
  title text not null default 'Untitled memory' check (char_length(title) between 1 and 120),
  storage_path text not null unique,
  mime_type text not null default 'image/png' check (mime_type in ('image/png','image/jpeg','image/webp')),
  size_bytes bigint not null check (size_bytes > 0 and size_bytes <= 8388608),
  visibility text not null default 'private' check (visibility in ('private','public','unlisted')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists photos_user_created_idx on public.photos(user_id, created_at desc);
create index if not exists albums_user_created_idx on public.albums(user_id, created_at desc);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, nullif(new.raw_user_meta_data ->> 'full_name',''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.albums enable row level security;
alter table public.photos enable row level security;

drop policy if exists "profile select own" on public.profiles;
create policy "profile select own" on public.profiles for select to authenticated using (auth.uid() = id);
drop policy if exists "profile insert own" on public.profiles;
create policy "profile insert own" on public.profiles for insert to authenticated with check (auth.uid() = id);
drop policy if exists "profile update own" on public.profiles;
create policy "profile update own" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "albums select own" on public.albums;
create policy "albums select own" on public.albums for select to authenticated using (auth.uid() = user_id);
drop policy if exists "albums insert own" on public.albums;
create policy "albums insert own" on public.albums for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "albums update own" on public.albums;
create policy "albums update own" on public.albums for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "albums delete own" on public.albums;
create policy "albums delete own" on public.albums for delete to authenticated using (auth.uid() = user_id);

drop policy if exists "photos select own" on public.photos;
create policy "photos select own" on public.photos for select to authenticated using (auth.uid() = user_id);
drop policy if exists "photos insert own" on public.photos;
create policy "photos insert own" on public.photos for insert to authenticated with check (auth.uid() = user_id and storage_path like auth.uid()::text || '/%');
drop policy if exists "photos update own" on public.photos;
create policy "photos update own" on public.photos for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "photos delete own" on public.photos;
create policy "photos delete own" on public.photos for delete to authenticated using (auth.uid() = user_id);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('clickme-photos', 'clickme-photos', false, 8388608, array['image/png','image/jpeg','image/webp'])
on conflict (id) do update set public = false, file_size_limit = 8388608, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "clickme storage read own" on storage.objects;
create policy "clickme storage read own" on storage.objects for select to authenticated using (bucket_id = 'clickme-photos' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "clickme storage upload own" on storage.objects;
create policy "clickme storage upload own" on storage.objects for insert to authenticated with check (bucket_id = 'clickme-photos' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "clickme storage update own" on storage.objects;
create policy "clickme storage update own" on storage.objects for update to authenticated using (bucket_id = 'clickme-photos' and (storage.foldername(name))[1] = auth.uid()::text) with check (bucket_id = 'clickme-photos' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "clickme storage delete own" on storage.objects;
create policy "clickme storage delete own" on storage.objects for delete to authenticated using (bucket_id = 'clickme-photos' and (storage.foldername(name))[1] = auth.uid()::text);
