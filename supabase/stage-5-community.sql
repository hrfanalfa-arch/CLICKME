-- CLICKME Stage 5: Community + Events. Run after supabase/schema.sql.
create extension if not exists pgcrypto;

create table if not exists public.photo_likes (
  id uuid primary key default gen_random_uuid(),
  photo_id uuid not null references public.photos(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(photo_id,user_id)
);
create index if not exists photo_likes_photo_idx on public.photo_likes(photo_id);

create table if not exists public.photo_comments (
  id uuid primary key default gen_random_uuid(),
  photo_id uuid not null references public.photos(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  body text not null check(char_length(body) between 1 and 500),
  created_at timestamptz not null default now()
);
create index if not exists photo_comments_photo_created_idx on public.photo_comments(photo_id,created_at);

create table if not exists public.content_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references auth.users(id) on delete cascade,
  photo_id uuid references public.photos(id) on delete cascade,
  comment_id uuid references public.photo_comments(id) on delete cascade,
  reason text not null check(char_length(reason) between 3 and 300),
  status text not null default 'pending' check(status in ('pending','reviewing','resolved','dismissed')),
  created_at timestamptz not null default now(),
  check ((photo_id is not null) <> (comment_id is not null))
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null check(char_length(name) between 3 and 100),
  description text check(description is null or char_length(description) <= 1000),
  event_date timestamptz,
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists events_owner_created_idx on public.events(owner_id,created_at desc);

-- Invitation codes are stored separately so event members cannot read the owner's code.
create table if not exists public.event_invites (
  event_id uuid primary key references public.events(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  access_code text not null unique default upper(substr(encode(gen_random_bytes(6),'hex'),1,8)),
  created_at timestamptz not null default now()
);

create table if not exists public.event_members (
  event_id uuid not null references public.events(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'guest' check(role in ('owner','admin','guest')),
  joined_at timestamptz not null default now(),
  primary key(event_id,user_id)
);
create index if not exists event_members_user_idx on public.event_members(user_id,event_id);

create table if not exists public.event_photos (
  event_id uuid not null references public.events(id) on delete cascade,
  photo_id uuid not null references public.photos(id) on delete cascade,
  added_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(event_id,photo_id)
);

create table if not exists public.guestbook_entries (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null check(char_length(display_name) between 1 and 60),
  message text not null check(char_length(message) between 1 and 500),
  created_at timestamptz not null default now()
);
create index if not exists guestbook_event_created_idx on public.guestbook_entries(event_id,created_at desc);

-- Event creator is automatically an owner-member.
create or replace function public.add_event_owner_member()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.event_members(event_id,user_id,role) values(new.id,new.owner_id,'owner') on conflict do nothing;
  insert into public.event_invites(event_id,owner_id) values(new.id,new.owner_id) on conflict do nothing;
  return new;
end; $$;
drop trigger if exists event_owner_member_trigger on public.events;
create trigger event_owner_member_trigger after insert on public.events for each row execute function public.add_event_owner_member();

-- Security-definer membership helper avoids recursive RLS checks.
create or replace function public.is_event_member(check_event_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.event_members m where m.event_id=check_event_id and m.user_id=auth.uid());
$$;
revoke all on function public.is_event_member(uuid) from public;
grant execute on function public.is_event_member(uuid) to authenticated;

-- Join by code without exposing the code in public event listings.
create or replace function public.join_event_by_code(input_code text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare found_id uuid;
begin
  if auth.uid() is null then raise exception 'Login diperlukan'; end if;
  select event_id into found_id from public.event_invites where upper(access_code)=upper(trim(input_code));
  if found_id is null then raise exception 'Kode event tidak ditemukan'; end if;
  insert into public.event_members(event_id,user_id,role) values(found_id,auth.uid(),'guest') on conflict do nothing;
  return found_id;
end; $$;
revoke all on function public.join_event_by_code(text) from public;
grant execute on function public.join_event_by_code(text) to authenticated;

alter table public.photo_likes enable row level security;
alter table public.photo_comments enable row level security;
alter table public.content_reports enable row level security;
alter table public.events enable row level security;
alter table public.event_members enable row level security;
alter table public.event_invites enable row level security;
alter table public.event_photos enable row level security;
alter table public.guestbook_entries enable row level security;

-- Public community content is limited to photos explicitly marked public.
drop policy if exists "public photos visible" on public.photos;
create policy "public photos visible" on public.photos for select to anon,authenticated using (visibility='public');
drop policy if exists "event members view linked photos" on public.photos;
create policy "event members view linked photos" on public.photos for select to authenticated using(exists(select 1 from public.event_photos ep where ep.photo_id=id and public.is_event_member(ep.event_id)));
drop policy if exists "public profiles visible" on public.profiles;
create policy "public profiles visible" on public.profiles for select to anon,authenticated using (true);

create policy "likes visible on public photos" on public.photo_likes for select to anon,authenticated using (exists(select 1 from public.photos p where p.id=photo_id and p.visibility='public'));
create policy "users like public photos" on public.photo_likes for insert to authenticated with check(user_id=auth.uid() and exists(select 1 from public.photos p where p.id=photo_id and p.visibility='public'));
create policy "users unlike own likes" on public.photo_likes for delete to authenticated using(user_id=auth.uid());

create policy "comments visible on public photos" on public.photo_comments for select to anon,authenticated using (exists(select 1 from public.photos p where p.id=photo_id and p.visibility='public'));
create policy "users comment on public photos" on public.photo_comments for insert to authenticated with check(user_id=auth.uid() and exists(select 1 from public.photos p where p.id=photo_id and p.visibility='public'));
create policy "users delete own comments" on public.photo_comments for delete to authenticated using(user_id=auth.uid());

create policy "reporter can create report" on public.content_reports for insert to authenticated with check(reporter_id=auth.uid());
create policy "reporter sees own reports" on public.content_reports for select to authenticated using(reporter_id=auth.uid());

create policy "public or member event list" on public.events for select to authenticated using(is_public or owner_id=auth.uid() or public.is_event_member(id));
create policy "owner reads own event invite" on public.event_invites for select to authenticated using(owner_id=auth.uid());

create policy "owner creates event" on public.events for insert to authenticated with check(owner_id=auth.uid());
create policy "owner updates event" on public.events for update to authenticated using(owner_id=auth.uid()) with check(owner_id=auth.uid());
create policy "owner deletes event" on public.events for delete to authenticated using(owner_id=auth.uid());

create policy "members see event members" on public.event_members for select to authenticated using(public.is_event_member(event_id));
create policy "members leave event" on public.event_members for delete to authenticated using(user_id=auth.uid() and role<>'owner');

create policy "event members see event photos" on public.event_photos for select to authenticated using(public.is_event_member(event_id));
create policy "members add own photos to event" on public.event_photos for insert to authenticated with check(added_by=auth.uid() and public.is_event_member(event_id) and exists(select 1 from public.photos p where p.id=photo_id and p.user_id=auth.uid()));
create policy "adder removes event photo" on public.event_photos for delete to authenticated using(added_by=auth.uid() or exists(select 1 from public.events e where e.id=event_id and e.owner_id=auth.uid()));

create policy "members read guestbook" on public.guestbook_entries for select to authenticated using(public.is_event_member(event_id));
create policy "members write guestbook" on public.guestbook_entries for insert to authenticated with check(user_id=auth.uid() and public.is_event_member(event_id));
create policy "authors delete guestbook" on public.guestbook_entries for delete to authenticated using(user_id=auth.uid() or exists(select 1 from public.events e where e.id=event_id and e.owner_id=auth.uid()));

-- Public photos can be read from the private bucket only when their metadata says public.
drop policy if exists "clickme storage read public photos" on storage.objects;
create policy "clickme storage read public photos" on storage.objects for select to anon,authenticated using(bucket_id='clickme-photos' and exists(select 1 from public.photos p where p.storage_path=name and p.visibility='public'));
drop policy if exists "clickme storage read event photos" on storage.objects;
create policy "clickme storage read event photos" on storage.objects for select to authenticated using(bucket_id='clickme-photos' and exists(select 1 from public.event_photos ep join public.photos p on p.id=ep.photo_id where p.storage_path=name and public.is_event_member(ep.event_id)));
