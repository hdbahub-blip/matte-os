-- Only the Grade 8 Ondskan school assignment; never private notes, mentor writes,
-- or changes to existing sharing/telemetry policies.
create table public.study_diary_drafts (
 learner_id uuid primary key references auth.users(id) on delete cascade,
 body jsonb not null,
 revision integer not null default 1 check (revision > 0),
 updated_at timestamptz not null default now(),
 check (octet_length(body::text) <= 460000 and jsonb_typeof(body)='object'
  and (body - array['date','parts','checks','progress'])='{}'::jsonb
  and body ?& array['date','parts','checks','progress']
  and jsonb_typeof(body->'date')='string' and length(body->>'date')<=100
  and jsonb_typeof(body->'parts')='object' and ((body->'parts') - array['start','body','end'])='{}'::jsonb
  and (body->'parts') ?& array['start','body','end']
  and jsonb_typeof(body#>'{parts,start}')='string' and length(body#>>'{parts,start}')<=30000
  and jsonb_typeof(body#>'{parts,body}')='string' and length(body#>>'{parts,body}')<=30000
  and jsonb_typeof(body#>'{parts,end}')='string' and length(body#>>'{parts,end}')<=30000
  and jsonb_typeof(body->'checks')='array'
  and jsonb_typeof(body->'progress')='object' and ((body->'progress') - array['lesson','part','answers'])='{}'::jsonb
 )
);
create table public.study_diary_shares (
 learner_id uuid primary key references auth.users(id) on delete cascade,
 mentor_id uuid not null references auth.users(id) on delete cascade,
 linked_at timestamptz not null
);
alter table public.study_diary_drafts enable row level security;
alter table public.study_diary_shares enable row level security;
revoke all on public.study_diary_drafts,public.study_diary_shares from public,anon,authenticated;
grant select on public.study_diary_drafts to authenticated;
grant insert (learner_id,body), update (body) on public.study_diary_drafts to authenticated;
grant select,insert,delete on public.study_diary_shares to authenticated;
grant update (mentor_id,linked_at) on public.study_diary_shares to authenticated;
create policy diary_share_read on public.study_diary_shares for select to authenticated using (
 learner_id=(select auth.uid()) or (
   mentor_id=(select auth.uid()) and exists(select 1 from public.study_links l where
    l.learner_id=study_diary_shares.learner_id and l.mentor_id=study_diary_shares.mentor_id
    and l.linked_at=study_diary_shares.linked_at and l.grade='grade8')));
create policy diary_share_insert on public.study_diary_shares for insert to authenticated with check (
 learner_id=(select auth.uid()) and exists(select 1 from public.study_links l where
  l.learner_id=study_diary_shares.learner_id and l.mentor_id=study_diary_shares.mentor_id
  and l.linked_at=study_diary_shares.linked_at and l.grade='grade8'));
create policy diary_share_update on public.study_diary_shares for update to authenticated using (
 learner_id=(select auth.uid())) with check (
 learner_id=(select auth.uid()) and exists(select 1 from public.study_links l where
  l.learner_id=study_diary_shares.learner_id and l.mentor_id=study_diary_shares.mentor_id
  and l.linked_at=study_diary_shares.linked_at and l.grade='grade8'));
create policy diary_share_delete on public.study_diary_shares for delete to authenticated using (
 learner_id=(select auth.uid()));
create policy diary_draft_read on public.study_diary_drafts for select to authenticated using (
 (learner_id=(select auth.uid()) and exists(select 1 from public.study_profiles p where
   p.user_id=study_diary_drafts.learner_id and p.role='learner' and p.grade='grade8'))
 or (
   exists(select 1 from public.study_profiles p where p.user_id=(select auth.uid()) and p.role='mentor')
   and exists(select 1 from public.study_profiles p where p.user_id=study_diary_drafts.learner_id and p.role='learner' and p.grade='grade8')
   and exists(select 1 from public.study_diary_shares s join public.study_links l
    on l.learner_id=s.learner_id and l.mentor_id=s.mentor_id and l.linked_at=s.linked_at and l.grade='grade8'
    where s.learner_id=study_diary_drafts.learner_id and s.mentor_id=(select auth.uid()))
 ));
create policy diary_draft_insert on public.study_diary_drafts for insert to authenticated with check (
 learner_id=(select auth.uid()) and exists(select 1 from public.study_profiles p where
  p.user_id=study_diary_drafts.learner_id and p.role='learner' and p.grade='grade8'));
create policy diary_draft_update on public.study_diary_drafts for update to authenticated using (
 learner_id=(select auth.uid())) with check (
 learner_id=(select auth.uid()) and exists(select 1 from public.study_profiles p where
  p.user_id=study_diary_drafts.learner_id and p.role='learner' and p.grade='grade8'));
create function public.study_diary_next_revision() returns trigger
 language plpgsql security invoker set search_path='' as $$
begin
 new.revision=old.revision+1;
 new.updated_at=now();
 return new;
end;
$$;
revoke all on function public.study_diary_next_revision() from public,anon,authenticated;
create trigger study_diary_revision before update on public.study_diary_drafts
 for each row execute function public.study_diary_next_revision();

-- Private versions let auto-merge stay unobtrusive even when two devices
-- edited the same paragraph. A mentor never reads this version history.
create table public.study_diary_history (
 learner_id uuid not null references auth.users(id) on delete cascade,
 revision integer not null check (revision>0),
 body jsonb not null check (octet_length(body::text)<=460000),
 updated_at timestamptz not null,
 primary key(learner_id,revision)
);
alter table public.study_diary_history enable row level security;
revoke all on public.study_diary_history from public,anon,authenticated;
grant select on public.study_diary_history to authenticated;
create policy diary_own_history on public.study_diary_history for select to authenticated using (
 learner_id=(select auth.uid()) and exists(select 1 from public.study_profiles p where
  p.user_id=study_diary_history.learner_id and p.role='learner' and p.grade='grade8'));
create schema if not exists study_diary_internal;
revoke all on schema study_diary_internal from public,anon,authenticated;
create function study_diary_internal.archive_revision() returns trigger
 language plpgsql security definer set search_path='' as $$
begin
 if new.body is distinct from old.body then
  insert into public.study_diary_history(learner_id,revision,body,updated_at)
  values(old.learner_id,old.revision,old.body,old.updated_at)
  on conflict do nothing;
  delete from public.study_diary_history h where h.learner_id=old.learner_id and h.revision<=old.revision-12;
 end if;
 return null;
end;
$$;
revoke all on function study_diary_internal.archive_revision() from public,anon,authenticated;
create trigger study_diary_archive after update on public.study_diary_drafts
 for each row execute function study_diary_internal.archive_revision();
