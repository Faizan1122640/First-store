## Goal

Add a protected admin panel reachable at `/admin` using existing React Router and Supabase Auth. Provide a test admin account to log in and verify.

## Current Stack

* React + Vite (`src/App.tsx`, `src/main.tsx`)

* React Router v7 (browser router)

* Supabase Auth and client (`src/lib/supabase.ts`)

* Zustand store for user state (`src/store/useStore.ts`)

## Routing & Guard

1. Update `src/App.tsx` to add a route: `path="/admin/*"`.
2. Create `src/pages/admin/AdminGuard.tsx` that:

   * Reads session via `getSupabase().auth.getSession()`.

   * Checks admin membership: `supabase.from('admins').select('id').eq('id', user.id).maybeSingle()`.

   * Shows loading while checking; redirects to `/login` if unauthenticated; shows 403 or redirects home if not admin.
3. Wrap all admin routes with `AdminGuard`.

## Admin UI (Phase 1)

Create minimal skeleton pages under `src/pages/admin/`:

* `AdminLayout.tsx`: Sidebar navigation (Dashboard, Products, Orders, Users, Settings) and content area.

* `Dashboard.tsx`: Summary cards using mock/real data (users/orders/products counts).

* `Products.tsx`: Read-only list using `listPaginated('products')` (from `src/lib/supabase.ts`).

* Wire nested routes under `/admin` (e.g., `/admin/products`).

## Supabase Schema (Admins)

Add an `admins` table and RLS policies in Supabase (run in your project at `VITE_SUPABASE_URL`):

```sql
create table if not exists public.admins (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'admin',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.admins enable row level security;

-- Allow authenticated users to check if they are admin
create policy if not exists admins_self_read
  on public.admins for select
  to authenticated
  using (id = auth.uid());
```

This keeps admin check secure on the client; no public listing.

## Test Admin Account

We will provision a test admin user in your Supabase:

* Email: `admin@test.com`

* Password: `Admin123!`
  Steps:

1. Sign up the user (via existing Register page or Supabase dashboard).
2. Insert the user into `admins` table: `insert into public.admins(id) values('<USER_ID>');`.
3. If email confirmation is enabled, either temporarily disable confirmation in Supabase Auth settings or confirm the inbox for `admin@test.com`.

## State Integration

* Continue using `useStore` for `user` and `isAuthenticated` (already present).

* Admin check is performed inside `AdminGuard` to avoid broad store changes.

## Security

* Keep env usage via `src/lib/supabase.ts`; do not expose keys.

* RLS ensures only the logged-in user can read their admin record.

## Files to Add/Update

* Update: `src/App.tsx` to register `/admin/*` route.

* Add: `src/pages/admin/AdminGuard.tsx`.

* Add: `src/pages/admin/AdminLayout.tsx`, `Dashboard.tsx`, `Products.tsx` (skeletons).

## Verification

* Log in with `admin@test.com` / `Admin123!`.

* Navigate to `/admin`; expect Dashboard.

* Log in with a non-admin user; navigating to `/admin` should redirect or show 403.

## Next Steps After Approval

* Implement the files and route.

* Provision the test admin (signup + admins insert) and share final login details.

* Expand Products to full CRUD and Orders/Users pages as needed.

