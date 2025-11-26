-- Drop existing policies if they exist
drop policy if exists admins_self_read on public.admins;
drop policy if exists admins_select_self on public.admins;
drop policy if exists admins_insert_self on public.admins;
drop policy if exists admins_update_self on public.admins;
drop policy if exists admins_delete_self on public.admins;

-- Create proper RLS policies for admins table
create policy admins_select_self
  on public.admins for select
  to authenticated
  using (id = auth.uid());

create policy admins_insert_self
  on public.admins for insert
  to authenticated
  with check (id = auth.uid());

create policy admins_update_self
  on public.admins for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

create policy admins_delete_self
  on public.admins for delete
  to authenticated
  using (id = auth.uid());