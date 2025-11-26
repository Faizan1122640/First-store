## Scope
- Remove all admin routes, pages, components, guards, state, and navigation
- Remove Supabase `admins` table and RLS/policies tied to admin access
- Clean up environment/config references and documentation related to admin

## Files To Remove/Update
- Routes: `src/App.tsx` (remove `/admin`, children, `/admin-direct`, `/admin-access`), `src/main.tsx` (no change unless router-only admin wiring exists)
- Navigation: `src/components/Header.tsx` (remove admin icon/link and `isAdmin` usage)
- Guards/Layout: `src/components/Admin/AdminGuard.tsx`, `src/components/Admin/AdminGuardDebug.tsx`, `src/components/Admin/AdminLayout.tsx`
- Pages: `src/pages/admin/` directory (DashboardPage, UsersPage, ProductsPage, OrdersPage, AdminSettingsPage)
- Admin helpers/components: `src/components/Admin/` directory (AdminStats, DashboardCharts, AdvancedUserManager, AdvancedOrderManager, BulkProductManager, AdvancedAnalytics, and all *MakeAdmin*/admin-promotion helpers)
- Admin access page: `src/pages/AdminAccessHelper.tsx`
- State: `src/store/useAdminStore.ts`, remove `isAdmin` and `setIsAdmin` from `src/store/useStore.ts` and any usage in `src/App.tsx` and `Header.tsx`
- Supabase: remove admin checks in `src/App.tsx` and anywhere querying `public.admins`
- Migrations: delete `supabase/migrations/20241113_create_admins_table.sql`, `20241113_fix_admin_permissions.sql`, `20241113_fix_admin_rls_policies.sql`, `20251114174409_grant_admins_permissions.sql`, `20251114174554_grant_auth_users_permissions.sql`, `20251115_adjust_admin_policies.sql`
- Adjust store models migration: update `supabase/migrations/20251114_create_store_models.sql` to remove RLS/policies that depend on `public.admins` and revise to public/auth policies as needed
- Documentation: delete `ADMIN_PANEL_DOCUMENTATION.md`

## Step-by-Step Implementation
1. Routing cleanup
   - In `src/App.tsx`, delete all admin route declarations and `AdminGuard` usage
   - Remove Supabase admin status bootstrapping and `setIsAdmin` calls
2. Navigation cleanup
   - In `src/components/Header.tsx`, remove admin icon/link and all logic branching on `isAdmin`
3. Remove admin state and guards
   - Delete `src/store/useAdminStore.ts`; remove admin state from `src/store/useStore.ts`
   - Delete `src/components/Admin/AdminGuard*.tsx` and `AdminLayout.tsx`
4. Remove admin UI
   - Delete everything under `src/pages/admin/` and `src/components/Admin/`
   - Delete `src/pages/AdminAccessHelper.tsx`
5. Supabase cleanup
   - Remove queries/inserts against `public.admins`
   - Delete admin-focused migrations; update `20251114_create_store_models.sql` to drop admin-gated RLS and adjust policies
6. Codebase sanitization
   - Search for remaining references to `admin`, `isAdmin`, `AdminLayout`, `AdminGuard`; remove or refactor
7. Verification
   - Build and run the app; ensure no broken imports or routes
   - Confirm store browsing/checkout flows still work without admin policies
8. Optional environment cleanup
   - If admin-only Supabase buckets/policies existed, adjust or remove

## Data & Migration Notes
- Dropping `public.admins` and admin policies requires a migration; ensure database is updated alongside code
- If production data exists, plan a safe deploy: apply revised policies, then remove code

## Deliverables
- Admin panel fully removed with clean build and working storefront operations
- Updated migrations eliminating admin dependencies

## Rollback
- Changes will be organized in a single branch and commits so the admin panel can be restored by reverting if needed

## Assumptions
- Storefront features do not depend on `admins` RLS; if any write paths rely on admin access, they will be removed alongside admin UI