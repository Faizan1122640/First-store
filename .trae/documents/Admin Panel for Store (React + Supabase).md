## What You Already Have
- React + TypeScript (Vite), Tailwind CSS, Zustand, React Router.
- Supabase for Auth + Postgres; `admins` table and RLS/policies exist.
- Admin routes, layout, and guard are in place: `/admin` with nested pages (Dashboard, Users, Products, Orders, Settings).
- Admin check via `useAdminStore` and `AdminGuard` using Supabase `admins` table.

## Goal
- A complete, role-based admin panel to manage products, categories, orders, users, and store settings with dashboards, analytics, and secure access.

## Scope & Features
1. Dashboard
- KPIs (revenue, orders, customers, top products) with time range filters.
- Charts (sales over time, product/category performance).
2. Products & Categories
- CRUD for products and categories.
- Image upload (Supabase Storage) and variants/attributes.
- Inventory tracking, price, sale price, status (draft/published), SEO fields.
3. Orders
- View, filter, search, paginate.
- Update status (pending/paid/shipped/canceled/refunded), notes, refunds.
- Order timeline and activity log.
4. Users
- List shoppers (`auth.users` + profile table), search, filter.
- View user’s orders, spend, last activity; password reset/send magic link.
5. Admin & Settings
- Role management via `admins` table (super_admin, admin).
- Store settings (tax, currency, payment providers, shipping, email).
- Feature flags and maintenance mode.

## Data Model (Supabase)
- `products(id, name, slug, description, price, sale_price, currency, stock, status, category_id, images: jsonb, attributes: jsonb, metadata: jsonb, created_at, updated_at)`
- `categories(id, name, slug, description, parent_id, created_at, updated_at)`
- `orders(id, user_id, status, subtotal, tax, shipping, total, currency, items: jsonb, shipping_address: jsonb, billing_address: jsonb, payment_intent_id, created_at, updated_at)`
- `order_items(id, order_id, product_id, quantity, unit_price, total)` (optional if not using `items: jsonb`)
- `profiles(user_id, full_name, avatar_url, phone, address: jsonb, created_at, updated_at)`
- `admins(user_id, role)` (already present)
- Storage bucket: `product-images` for uploads

## Security & RBAC
- Enforce RLS:
  - Only admins can write to `products`, `categories`, `orders`, `profiles` (except self-write for profiles).
  - Public read policies for `products`/`categories` (published only).
  - `orders` readable by owner and admins; writable by admins.
- Roles: `super_admin` can manage admins and settings; `admin` manages catalog/orders.

## Frontend Implementation
- Routing: Keep `/admin` with nested routes and `AdminGuard`.
- State: Extend Zustand stores; add dedicated admin slices for products, categories, orders, users.
- Data layer: Use `src/lib/supabase.ts` throughout; centralize queries and pagination helpers.
- UI patterns: Data tables with filter/sort, forms with validation, modals/drawers; use existing Tailwind conventions.
- File uploads: Supabase Storage client; image preview, progress, and error handling.
- Real-time: Optional realtime channels for order status updates.

## Pages & Components
- `DashboardPage`: KPIs, `AdminStats`, `DashboardCharts` wired to real data.
- `ProductsPage`: table + filters; create/edit product form; image uploader.
- `CategoriesPage`: manage categories; tree/parent relationships.
- `OrdersPage`: table + status actions; detail view with timeline.
- `UsersPage`: list `auth.users` + `profiles`; user detail panel.
- `AdminSettingsPage`: role management, store settings.
- Shared components: `AdminLayout`, `AdminGuard`, `DataTable`, `Form`, `Uploader`.

## Files to Update (indicative)
- `src/pages/admin/*.tsx` connect to Supabase queries.
- `src/store/useAdminStore.ts` extend with product/order/user actions.
- `src/lib/supabase.ts` add helpers for storage and pagination.
- `supabase/migrations/*` create tables/rls/policies/buckets.

## Testing & Verification
- Seed scripts for Supabase (sample products, categories, test users, orders).
- Unit tests for stores and utility functions.
- Integration tests: admin flows (create product, update order, manage roles).
- Manual verification with preview URLs; protect routes via guard.

## Rollout Plan
- Phase 1: Migrations for products/categories/orders/profiles + storage; RLS.
- Phase 2: Wire Dashboard to real data.
- Phase 3: Implement Products & Categories CRUD + upload.
- Phase 4: Implement Orders management.
- Phase 5: Implement Users list & profiles.
- Phase 6: Admin settings & role management.
- Phase 7: Polish, tests, analytics, performance.

## Next Step
- Confirm the plan and priority order (e.g., start with Products CRUD). Once confirmed, I will implement migrations, wire pages to Supabase, and deliver verified previews step-by-step.