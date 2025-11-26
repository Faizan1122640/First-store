## Objectives
- Deliver a production-grade admin panel with secure authentication, robust RBAC, comprehensive logging, moderation tools, reporting, and system configuration.
- Use Supabase for auth, RBAC (admins table + policies), data storage, and server-side enforcement; React + Zustand for UI state.

## Current State (Baseline)
- Admin routes, guard and layout exist: `src/pages/admin/*`, protected by `AdminGuard` using `isAdmin` and Supabase session.
- Products page already reads from DB; Orders/Users wired but require DB schema + RLS.
- Playwright MCP available for e2e automation; environment set via `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY`.

## Architecture Overview
- Authentication: Supabase Auth with session; `AdminGuard` gating `/admin/*`.
- RBAC: `public.admins` table to define admin role + permissions; optional roles `owner`, `manager`, `moderator` with scoped policies.
- Data: Core tables (`products`, `categories`, `orders`, `order_items`, `profiles`, `content_submissions`, `settings`, `audit_logs`).
- Logging: Write every admin action to `audit_logs` with timestamp, admin id, action type, resource identifiers, and before/after JSON snapshots.
- Enforcement: Row Level Security policies ensure only admins can read/write admin data; moderators limited to moderation actions.

## Database Schema (Supabase)
1. Admins / Roles
- `admins(id uuid pk ref auth.users, email text, role text default 'admin', permissions text[], created_at, updated_at)`
- RLS: select for authenticated; write limited to admins; optional role-based policies per table.

2. Users / Profiles
- `profiles(user_id pk ref auth.users, full_name, avatar_url, phone, address jsonb, created_at, updated_at)`
- RLS: self-select/update; admin select/delete.

3. Content Moderation
- `content_submissions(id uuid pk, user_id ref auth.users, type text, status text check in('pending','approved','rejected'), payload jsonb, notes text, created_at, updated_at, reviewed_by uuid ref auth.users)`
- RLS: create by authenticated; select/update by admins/moderators; reviewers tracked.

4. Settings / System Configuration
- `settings(key text pk, value jsonb, updated_by uuid, updated_at timestamptz)`
- RLS: select public; update only admins.

5. Reporting / Metrics
- Event facts via `audit_logs` + materialized views:
  - `mv_daily_activity(admin_id, date, actions_count, approvals, rejections, edits, user_ops, content_ops)`
  - `mv_usage_stats(date, logins, submissions, orders, revenue)` (based on existing store tables)

6. Audit Logging
- `audit_logs(id uuid pk, timestamp timestamptz default now(), admin_id uuid, action text, resource_type text, resource_id text, before jsonb, after jsonb, success boolean, error text)`
- Triggers: optional automatic logs on updates; otherwise explicit writes from UI services.

## RBAC Policies (Examples)
- Products/Orders/Users select/update/delete allowed if `exists(select 1 from admins where id = auth.uid())`.
- Moderators: `permissions` array includes `moderate_content`; policies allow update on `content_submissions` for users with that permission.
- Owners/Managers: broader permissions array (`manage_users`, `manage_settings`, `manage_reports`).

## Admin Authentication & Session Flow
- Maintain session in store (`useStore`); `AdminGuard` enforces role via `isAdmin(userId)`.
- Admin login page retains current UX, plus MFA option (Supabase auth) if enabled.
- Session change subscribed in `src/App.tsx` with `supabase.auth.onAuthStateChange`.

## UI Modules & Pages
1. Dashboard (`src/pages/admin/Dashboard.tsx`)
- KPIs: total users, submissions pending, orders, revenue.
- Activity timeline: recent `audit_logs` entries with action badges.
- Charts: daily activity, top actions, content approval rates.

2. User Management (`src/pages/admin/Users.tsx`)
- Table: search/filter/sort (name, role, status, date).
- CRUD: create/edit/delete users (writes to `profiles` and toggles role in `admins`).
- Role assignment: dropdown + confirmation; bulk role changes; validation on email format.
- Action logging: every change writes to `audit_logs` with before/after snapshots.

3. Content Moderation (`src/pages/admin/Moderation.tsx`)
- Queue: list `content_submissions` pending with filters by type/date/user.
- Actions: approve/reject/edit with notes; bulk approve/reject.
- Diff view: show changes before committing edits; log before/after.

4. System Settings (`src/pages/admin/Settings.tsx`)
- Editable configuration keys: site name, banner toggles, feature flags, payment settings (non-secret client toggles).
- Validation and confirmation for risky changes; logs include key and value diff.

5. Reporting (`src/pages/admin/Reports.tsx`)
- Generate usage statistics over date ranges; export CSV/JSON.
- Pre-computed materialized views + on-the-fly aggregations.
- Scheduled refresh (manual button) and timestamp of last refresh.

## Logging Strategy
- Client writes to `audit_logs` via a unified helper `logAdminAction({ action, resourceType, resourceId, before, after, success, error })` in `src/lib/supabase.ts`.
- Use transactions where needed: perform op then write log atomically; Supabase supports Postgres RPC or batching with minimal consistency guarantees.
- Sensitive data: avoid logging secrets; redact fields in `before/after` snapshots (e.g., passwords).

## Validation, Confirmation & UX
- Validation schemas per form (name/email/price/status). Display inline errors.
- Confirmation dialogs for destructive actions (delete user/product, bulk role changes, reject content).
- Toast feedback for all actions, with error details; retry flows where possible.

## Accessibility & Responsiveness
- Tailwind classes + semantic HTML; ensure focus management and keyboard navigation.
- ARIA labels for buttons and dialogs; high contrast modes supported.
- Responsive layout in AdminLayout; tables collapse gracefully on small screens.

## Bulk Operations
- Multi-select rows with sticky action bar: delete, role assignment, approve/reject, export.
- Server-side handling in batched operations; log one summary record plus per-resource logs.

## Search/Filter/Sort for Tables
- Client side with debounced search; server-side filters via Supabase `listPaginated` with `ilike`, ordering by selectable columns.
- Persist filters in query params; restore on page load.

## Security Best Practices
- Enforce RLS for all admin-only tables; deny writes by default.
- Avoid exposing secrets in client-configurable settings.
- Rate-limit sensitive actions via application logic; optional RPC doing checks.
- MFA-ready auth; secure logout; session timeout optional.

## Testing & Quality
- Unit tests: utility functions, store actions, validation logic.
- Integration tests: RBAC flows, logging writes, moderation actions against a test DB.
- E2E (Playwright MCP):
  - Admin login → navigate to modules → perform CRUD/moderation/settings/report export.
  - Assertions on table updates and audit logs.
- Error injection tests: simulate failed DB writes and ensure proper feedback.

## Documentation
- Admin Guide: roles and permissions, module usage, bulk operations, search/filter/sort, CSV export.
- Ops Guide: environment variables, applying SQL migrations, seeding data, running tests.

## Implementation Plan (Files & Changes)
- `src/lib/supabase.ts`: add helpers `logAdminAction`, `upsert/delete/get` utilities, pagination and filters.
- `src/pages/admin/*`: implement modules (Users, Moderation, Settings, Reports) following existing layout.
- `src/components/admin/*`: shared table, filters, bulk actions toolbar, modals, confirm dialogs.
- `src/store/useStore.ts`: extend with admin UI states (selection, filters) and loading flags.
- SQL: create tables and RLS policies above; script `setup_admin.js` + `seed_data.js` to bootstrap.

## Milestones
1. Foundations: finalize SQL/RLS, ensure admin login & guard stable.
2. Users module: CRUD + role assignment + logging.
3. Moderation module: queue, approve/reject/edit + logging.
4. Settings module: config editor + logging.
5. Reporting module: metrics views, exports.
6. Bulk operations, search/filter/sort and accessibility polish.
7. Tests (unit/integration/e2e) and documentation.

## Requirements & Assumptions
- Environment: `.env.local` with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` configured for your `Fashion Store` project.
- Applying SQL migrations is required to make admin actions work; I will provide and execute scripts as part of implementation after approval.

## Confirmation
- If you approve this plan, I will: apply SQL/RLS via Supabase MCP, implement the modules and logging, seed minimal data, and complete tests/documentation to make the admin panel fully workable.