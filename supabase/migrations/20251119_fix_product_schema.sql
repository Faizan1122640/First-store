-- Add missing columns to products table to match admin form
-- This migration fixes the schema mismatch between ProductForm and database

-- Add missing columns for product management
alter table public.products
add column if not exists brand text,
add column if not exists colors jsonb default '[]',
add column if not exists sizes jsonb default '[]',
add column if not exists featured boolean default false,
add column if not exists quantity integer default 0,
add column if not exists original_price numeric(12,2),
add column if not exists sale_price numeric(12,2);

-- Update existing products to have default values if needed
update public.products
set
  colors = coalesce(colors, '[]'),
  sizes = coalesce(sizes, '[]'),
  featured = coalesce(featured, false),
  quantity = coalesce(quantity, 0)
where colors is null or sizes is null or featured is null or quantity is null;

-- Update status to use consistent values
update public.products
set status = 'active'
where status = 'published';

-- Fix RLS policy to allow admins to see all products (not just published ones)
drop policy if exists products_public_read on public.products;
create policy products_public_read
  on public.products for select
  to authenticated, anon
  using (status = 'active' or status = 'published');

-- Add policy for admins to read all products
drop policy if exists products_admin_read on public.products;
create policy products_admin_read
  on public.products for select
  to authenticated
  using (exists(select 1 from public.admins a where a.id = auth.uid()));
  using (exists(select 1 from public.admins a where a.id = auth.uid()));

-- Keep existing admin policies for insert/update/delete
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

-- Create indexes for performance
create index if not exists products_brand_idx on public.products(brand);
create index if not exists products_featured_idx on public.products(featured);
create index if not exists products_quantity_idx on public.products(quantity);

-- Add comment to document the changes
comment on column public.products.brand is 'Product brand/manufacturer name';
comment on column public.products.colors is 'Available colors for the product (JSON array)';
comment on column public.products.sizes is 'Available sizes for the product (JSON array)';
comment on column public.products.featured is 'Whether product is featured/new';
comment on column public.products.quantity is 'Stock quantity';
comment on column public.products.original_price is 'Original price before sale';