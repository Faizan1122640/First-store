alter table if exists public.admins enable row level security;

drop policy if exists admins_self_read on public.admins;
create policy admins_self_read
  on public.admins for select
  to authenticated
  using (id = auth.uid());

drop policy if exists admins_admin_insert on public.admins;
create policy admins_admin_insert
  on public.admins for insert
  to authenticated
  with check (exists(select 1 from public.admins a where a.id = auth.uid()));

drop policy if exists admins_admin_update on public.admins;
create policy admins_admin_update
  on public.admins for update
  to authenticated
  using (exists(select 1 from public.admins a where a.id = auth.uid()))
  with check (exists(select 1 from public.admins a where a.id = auth.uid()));

drop policy if exists admins_admin_delete on public.admins;
create policy admins_admin_delete
  on public.admins for delete
  to authenticated
  using (exists(select 1 from public.admins a where a.id = auth.uid()));