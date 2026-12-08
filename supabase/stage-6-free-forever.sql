-- CLICKME Stage 6: Free Forever + Admin Moderation
-- Run AFTER schema.sql and stage-5-community.sql.
-- No billing tables, payment provider, or paid-plan gate is introduced.

create table if not exists public.clickme_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.clickme_admins enable row level security;

create or replace function public.is_clickme_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.clickme_admins a where a.user_id = auth.uid()
  );
$$;
revoke all on function public.is_clickme_admin() from public;
grant execute on function public.is_clickme_admin() to authenticated;

-- Admin table is deliberately not directly readable/writable by client roles.
revoke all on public.clickme_admins from anon, authenticated;

-- Admins can inspect reports and update only their moderation status.
drop policy if exists "admins read all reports" on public.content_reports;
create policy "admins read all reports" on public.content_reports
for select to authenticated using (public.is_clickme_admin());

drop policy if exists "admins update report status" on public.content_reports;
create policy "admins update report status" on public.content_reports
for update to authenticated
using (public.is_clickme_admin())
with check (
  public.is_clickme_admin()
  and status in ('pending','reviewing','resolved','dismissed')
);

-- Read-only inspection of reported material for moderation context.
drop policy if exists "admins inspect photos" on public.photos;
create policy "admins inspect photos" on public.photos
for select to authenticated using (public.is_clickme_admin());

drop policy if exists "admins inspect comments" on public.photo_comments;
create policy "admins inspect comments" on public.photo_comments
for select to authenticated using (public.is_clickme_admin());

drop policy if exists "admins inspect profiles" on public.profiles;
create policy "admins inspect profiles" on public.profiles
for select to authenticated using (public.is_clickme_admin());

-- Allow administrators to read objects in the private photo bucket for review.
drop policy if exists "clickme storage read admin moderation" on storage.objects;
create policy "clickme storage read admin moderation" on storage.objects
for select to authenticated
using (bucket_id = 'clickme-photos' and public.is_clickme_admin());

-- Add your own account as an administrator using the Supabase SQL Editor.
-- Replace the UUID with auth.users.id for your account, then run:
-- insert into public.clickme_admins (user_id) values ('YOUR-AUTH-USER-UUID')
-- on conflict (user_id) do nothing;

grant select, update on public.content_reports to authenticated;
