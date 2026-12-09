-- CLICKME Stage 8: Enhancements (RSVP, realtime comments, auto-flag moderation)
-- Run after stage-7-production.sql.

-- #4: RSVP status on event members
alter table public.event_members add column if not exists rsvp_status text not null default 'going' check(rsvp_status in ('going','maybe','not_going'));

-- #4: RPC to set RSVP status (security definer, requires membership)
create or replace function public.set_rsvp(target_event uuid, rsvp text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Login diperlukan'; end if;
  if rsvp not in ('going','maybe','not_going') then raise exception 'Status tidak valid'; end if;
  if not exists(select 1 from public.event_members m where m.event_id = target_event and m.user_id = auth.uid()) then
    raise exception 'Kamu belum bergabung dengan event ini';
  end if;
  update public.event_members set rsvp_status = rsvp where event_id = target_event and user_id = auth.uid();
end; $$;
revoke all on function public.set_rsvp(uuid, text) from public;
grant execute on function public.set_rsvp(uuid, text) to authenticated;

-- #7: enable realtime for photo comments (idempotent)
do $$
begin
  if not exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    create publication supabase_realtime;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'photo_comments'
  ) then
    alter publication supabase_realtime add table public.photo_comments;
  end if;
end $$;

-- #9: auto-flag content reported >= 3 times
create or replace function public.auto_flag_reports()
returns trigger language plpgsql security definer set search_path = '' as $$
declare cnt int;
begin
  if new.photo_id is not null then
    select count(*) into cnt from public.content_reports where photo_id = new.photo_id and status = 'pending';
    if cnt >= 3 then
      update public.content_reports set status = 'reviewing' where photo_id = new.photo_id and status = 'pending';
    end if;
  end if;
  return new;
end; $$;
drop trigger if exists content_reports_auto_flag on public.content_reports;
create trigger content_reports_auto_flag after insert on public.content_reports
for each row execute function public.auto_flag_reports();
