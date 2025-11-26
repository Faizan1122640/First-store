create table if not exists public.admins (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'admin',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.admins enable row level security;

drop policy if exists admins_self_read on public.admins;
create policy admins_self_read
  on public.admins for select
  to authenticated
  using (id = auth.uid());