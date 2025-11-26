-- Fix infinite recursion in admins table RLS policies
-- Drop all existing policies first
drop policy if exists admins_self_read on public.admins;
drop policy if exists admins_select_self on public.admins;
drop policy if exists admins_insert_self on public.admins;
drop policy if exists admins_update_self on public.admins;
drop policy if exists admins_delete_self on public.admins;

-- Create a single, clean RLS policy for admins table
create policy "Admins can view their own record"
  on public.admins for select
  to authenticated
  using (id = auth.uid());

create policy "Admins can insert their own record"
  on public.admins for insert
  to authenticated
  with check (id = auth.uid());

create policy "Admins can update their own record"
  on public.admins for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());