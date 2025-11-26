-- Create core store tables: categories, products, profiles, orders, order_items
-- Enable RLS and add role-based policies backed by existing `admins` table
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  parent_id uuid references public.categories(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.categories enable row level security;

drop policy if exists categories_public_read on public.categories;
create policy categories_public_read
  on public.categories for select
  to authenticated, anon
  using (true);

drop policy if exists categories_admin_write on public.categories;
create policy categories_admin_write
  on public.categories for insert
  to authenticated
  with check (exists(select 1 from public.admins a where a.id = auth.uid()));

drop policy if exists categories_admin_update on public.categories;
create policy categories_admin_update
  on public.categories for update
  to authenticated
  using (exists(select 1 from public.admins a where a.id = auth.uid()))
  with check (exists(select 1 from public.admins a where a.id = auth.uid()));

drop policy if exists categories_admin_delete on public.categories;
create policy categories_admin_delete
  on public.categories for delete
  to authenticated
  using (exists(select 1 from public.admins a where a.id = auth.uid()));

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  price numeric(12,2) not null,
  sale_price numeric(12,2),
  currency text not null default 'USD',
  stock integer not null default 0,
  status text not null default 'draft',
  category_id uuid references public.categories(id) on delete set null,
  images jsonb default '[]',
  attributes jsonb default '{}',
  metadata jsonb default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.products enable row level security;

drop policy if exists products_public_read on public.products;
create policy products_public_read
  on public.products for select
  to authenticated, anon
  using (status = 'published');

drop policy if exists products_admin_insert on public.products;
create policy products_admin_insert
  on public.products for insert
  to authenticated
  with check (exists(select 1 from public.admins a where a.id = auth.uid()));

drop policy if exists products_admin_update on public.products;
create policy products_admin_update
  on public.products for update
  to authenticated
  using (exists(select 1 from public.admins a where a.id = auth.uid()))
  with check (exists(select 1 from public.admins a where a.id = auth.uid()));

drop policy if exists products_admin_delete on public.products;
create policy products_admin_delete
  on public.products for delete
  to authenticated
  using (exists(select 1 from public.admins a where a.id = auth.uid()));

create index if not exists products_category_idx on public.products(category_id);
create index if not exists products_status_idx on public.products(status);
create index if not exists products_created_at_idx on public.products(created_at desc);

create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text,
  phone text,
  address jsonb default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists profiles_self_select on public.profiles;
create policy profiles_self_select
  on public.profiles for select
  to authenticated
  using (user_id = auth.uid() or exists(select 1 from public.admins a where a.id = auth.uid()));

drop policy if exists profiles_self_upsert on public.profiles;
create policy profiles_self_upsert
  on public.profiles for insert
  to authenticated
  with check (user_id = auth.uid() or exists(select 1 from public.admins a where a.id = auth.uid()));

drop policy if exists profiles_self_update on public.profiles;
create policy profiles_self_update
  on public.profiles for update
  to authenticated
  using (user_id = auth.uid() or exists(select 1 from public.admins a where a.id = auth.uid()))
  with check (user_id = auth.uid() or exists(select 1 from public.admins a where a.id = auth.uid()));

drop policy if exists profiles_admin_delete on public.profiles;
create policy profiles_admin_delete
  on public.profiles for delete
  to authenticated
  using (exists(select 1 from public.admins a where a.id = auth.uid()));

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  status text not null default 'pending',
  subtotal numeric(12,2) not null default 0,
  tax numeric(12,2) not null default 0,
  shipping numeric(12,2) not null default 0,
  total numeric(12,2) not null default 0,
  currency text not null default 'USD',
  items jsonb default '[]',
  shipping_address jsonb default '{}',
  billing_address jsonb default '{}',
  payment_intent_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.orders enable row level security;

drop policy if exists orders_owner_select on public.orders;
create policy orders_owner_select
  on public.orders for select
  to authenticated
  using (user_id = auth.uid() or exists(select 1 from public.admins a where a.id = auth.uid()));

drop policy if exists orders_owner_insert on public.orders;
create policy orders_owner_insert
  on public.orders for insert
  to authenticated
  with check (user_id = auth.uid() or exists(select 1 from public.admins a where a.id = auth.uid()));

drop policy if exists orders_admin_update on public.orders;
create policy orders_admin_update
  on public.orders for update
  to authenticated
  using (exists(select 1 from public.admins a where a.id = auth.uid()))
  with check (exists(select 1 from public.admins a where a.id = auth.uid()));

drop policy if exists orders_admin_delete on public.orders;
create policy orders_admin_delete
  on public.orders for delete
  to authenticated
  using (exists(select 1 from public.admins a where a.id = auth.uid()));

create index if not exists orders_user_idx on public.orders(user_id);
create index if not exists orders_status_idx on public.orders(status);
create index if not exists orders_created_at_idx on public.orders(created_at desc);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete set null,
  quantity integer not null default 1,
  unit_price numeric(12,2) not null,
  total numeric(12,2) not null
);

alter table public.order_items enable row level security;

drop policy if exists order_items_admin_all on public.order_items;
create policy order_items_admin_all
  on public.order_items for all
  to authenticated
  using (exists(select 1 from public.admins a where a.id = auth.uid()))
  with check (exists(select 1 from public.admins a where a.id = auth.uid()));

create index if not exists order_items_order_idx on public.order_items(order_id);

insert into storage.buckets(id, name, public)
select 'product-images', 'product-images', true
where not exists (select 1 from storage.buckets b where b.id = 'product-images');

drop policy if exists storage_product_images_public_read on storage.objects;
create policy storage_product_images_public_read
  on storage.objects for select
  to authenticated, anon
  using (bucket_id = 'product-images');

drop policy if exists storage_product_images_admin_insert on storage.objects;
create policy storage_product_images_admin_insert
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'product-images' and exists(select 1 from public.admins a where a.id = auth.uid()));

drop policy if exists storage_product_images_admin_update on storage.objects;
create policy storage_product_images_admin_update
  on storage.objects for update
  to authenticated
  using (bucket_id = 'product-images' and exists(select 1 from public.admins a where a.id = auth.uid()))
  with check (bucket_id = 'product-images' and exists(select 1 from public.admins a where a.id = auth.uid()));

drop policy if exists storage_product_images_admin_delete on storage.objects;
create policy storage_product_images_admin_delete
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'product-images' and exists(select 1 from public.admins a where a.id = auth.uid()));

create or replace function public.touch_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists products_touch_updated_at on public.products;
create trigger products_touch_updated_at
before update on public.products
for each row execute function public.touch_updated_at();

drop trigger if exists categories_touch_updated_at on public.categories;
create trigger categories_touch_updated_at
before update on public.categories
for each row execute function public.touch_updated_at();

drop trigger if exists profiles_touch_updated_at on public.profiles;
create trigger profiles_touch_updated_at
before update on public.profiles
for each row execute function public.touch_updated_at();

drop trigger if exists orders_touch_updated_at on public.orders;
create trigger orders_touch_updated_at
before update on public.orders
for each row execute function public.touch_updated_at();
