-- CLICKME Stage 7: production hardening for Vercel deployment.
-- Run AFTER schema.sql, stage-5-community.sql and stage-6-free-forever.sql.
-- Limit admin client-side updates to the moderation status column only.

revoke update on public.content_reports from authenticated;
grant update (status) on public.content_reports to authenticated;

-- Reassert the admin-only update policy. The column grant above prevents
-- changing reporter_id, target IDs, reason, or created_at through the client.
drop policy if exists "admins update report status" on public.content_reports;
create policy "admins update report status"
on public.content_reports
for update
to authenticated
using (public.is_clickme_admin())
with check (
  public.is_clickme_admin()
  and status in ('pending', 'reviewing', 'resolved', 'dismissed')
);

-- Keep report reading available to both the reporter (existing Stage 5 policy)
-- and administrators (Stage 6 policy). No public read access is added.
