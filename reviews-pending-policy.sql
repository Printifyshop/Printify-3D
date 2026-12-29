-- Run in Supabase SQL Editor to require approval before a review is public.
-- This file is prepared locally; it has not been applied to the database.

begin;

alter table public.reviews enable row level security;
alter table public.reviews alter column approved set default false;
grant select, insert on public.reviews to anon, authenticated;

do $$
declare policy_row record;
begin
  for policy_row in
    select policyname
    from pg_policies
    where schemaname = 'public'
      and tablename = 'reviews'
      and cmd in ('INSERT', 'SELECT', 'ALL')
  loop
    execute format('drop policy if exists %I on public.reviews', policy_row.policyname);
  end loop;
end;
$$;

create policy "Visitors can read approved reviews"
  on public.reviews for select to anon, authenticated
  using (approved = true);

create policy "Visitors can submit reviews for approval"
  on public.reviews for insert to anon, authenticated
  with check (approved = false);

commit;
