## Goals
- Remove every mock dataset from the app and admin.
- Wire all data reads/writes to Supabase (products, categories, orders, users).
- Enforce admin-only access using the `admins` table; no bypasses.

## What’s Using Mock Data Now
- `src/data/mockData.ts` provides `products`, `mockReviews`, `reviews`, `categories` used across UI.
- Storefront:
  - `src/pages/HomePage.tsx:8` imports `products` and loads into store `src/pages/HomePage.tsx:16`.
  - `src/pages/ProductDetailPage.tsx:6` imports `products` and `mockReviews`; product lookup at `src/pages/ProductDetailPage.tsx:21`, reviews at `src/pages/ProductDetailPage.tsx:48`.
  - `src/App.tsx:19` imports mock products and sets them `src/App.tsx:35`.
  - `src/pages/ProductListingPage.tsx` reads `useStore.products` which currently come from mocks.
- Admin:
  - `src/pages/admin/Orders.tsx:39-155` seeds `mockOrders`.
  - `src/pages/admin/Users.tsx:35-157` seeds `mockUsers`.

## Admin Access
- Guard already checks `admins` via `isAdmin` (`src/pages/admin/AdminGuard.tsx:33`).
- Keep AdminGuard as-is. Ensure an entry exists in `public.admins` for your admin account.

## Storefront: Replace Mocks With Supabase
- Home page:
  - Remove `mockData` import (`src/pages/HomePage.tsx:8`).
  - Replace `setProducts(products)` (`src/pages/HomePage.tsx:16`) with a Supabase fetch:
    - New arrivals: query `products` ordered by `created_at` desc, limit 8.
    - Bestsellers: use `featured = true` as proxy; query `products` where `featured` is true, limit 8.
  - Keep `NewUserPopup` if desired (pure UI).
- Product listing:
  - Stop relying on `useStore.products` mocks.
  - Fetch products from `products` with pagination and map DB fields to `Product` type (use `images`, `colors`, `sizes`, `price`, `original_price`, `status`, `category_id`).
  - Apply client-side filters on the fetched list as it does now.
- Product detail:
  - Remove `mockData` import (`src/pages/ProductDetailPage.tsx:6`).
  - Fetch product by `id` from `products` (`id`, `name`, `description`, `images`, `colors`, `sizes`, `price`, `original_price`).
  - Reviews: no `reviews` table exists; hide reviews section for now or implement DB later.

## Admin: Replace Mocks With Supabase
- Products:
  - Already reading from DB via `listPaginated` (`src/pages/admin/Products.tsx:48-55`). Leave in place.
- Orders:
  - Replace `mockOrders` seed (`src/pages/admin/Orders.tsx:39-155`) with Supabase queries:
    - Read from `orders` (`id, order_number, customer_name, customer_email, total, status, payment_status, created_at, shipping_address`).
    - For items, either do a nested select on `order_items` or a separate query per selected order.
    - Map DB rows to `OrderRow` for UI.
- Users:
  - Replace `mockUsers` seed (`src/pages/admin/Users.tsx:35-157`) with Supabase queries:
    - Read from `profiles` (`user_id as id, full_name as name, phone, address`).
    - Determine role via `admins` (if `id` appears in `admins`, role = `admin`, else `customer`).
    - Email isn’t in `profiles` by default; if needed, add `email` to `profiles` or show `N/A`.

## Types & State Adjustments
- `src/types/index.ts` Product has fields not present in DB: `rating`, `reviewCount`, `brand`, `isBestseller`. Treat as optional/derive:
  - `rating`/`reviewCount`: set undefined; remove UI dependencies or guard.
  - `isBestseller`: derive from `featured`.
  - `inStock`: derive from `quantity > 0` (DB uses `quantity` and `track_inventory`).
- `src/store/useStore.ts`:
  - Keep store; change `setProducts` callers to use DB results.
  - Filtering/sorting logic should guard optional fields (`reviewCount`, `rating`).

## Environment & Database
- Ensure `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are set; the app already guards with `hasSupabaseEnv()` (`src/lib/supabase.ts:6-13`).
- Confirm migrations are applied:
  - `products`, `categories`, `orders`, `order_items`, `admins`, `profiles`.
- Seed your admin:
  - Insert your `auth.users.id` and `email` into `public.admins` so `AdminGuard` allows access.

## Clean-Up
- Remove `src/data/mockData.ts` after all references are gone.
- Remove any mock-dependent UI bits (e.g., reviews display) or gate behind existence checks.

## Verification
- Start app, log in as admin, confirm `/admin/*` routes load.
- Home page shows new arrivals and featured products from DB.
- Product listing filters/sorts on DB items.
- Admin Orders pulls real orders; item details load on view.
- Admin Users lists `profiles` and marks admins correctly.

## Next Optional Step (if you want reviews)
- Add `public.reviews` table and RLS, then wire `ProductDetailPage` to read/write reviews. I can spec this in a follow-up.