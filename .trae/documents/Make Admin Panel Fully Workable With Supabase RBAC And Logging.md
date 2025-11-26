## Goals

* Make the admin panel fully usable: products, orders, users, moderation, settings, reports — all backed by Supabase with secure RBAC and audit logging.

## Prerequisites

* Environment: add both env vars in `.env.local` and restart dev server

  * `VITE_SUPABASE_URL=<your project URL>`

  * `VITE_SUPABASE_ANON_KEY=<your anon key>`

* Ensure `admin@test.com` exists and is in `public.admins` (run the provided admin setup script or insert manually).

## Supabase Database Setup

1. Create/verify core tables (run in SQL editor)

* `public.admins` — role table; RLS allows admin self-select.

* `public.products`, `public.categories` — products; RLS: admin select/update/delete.

* `public.orders`, `public.order_items` — orders; RLS: admin select/update.

* `public.profiles` — user profiles; RLS: self-select/update, admin select/delete.

* `public.content_submissions` — moderation queue; RLS: authenticated insert; admin/moderator select/update.

* `public.settings` — application configuration; RLS: admin select/upsert/update.

* `public.audit_logs` — action ledger; RLS: admin insert/select.

1. Apply admin-select/update policies so UI queries succeed. I will execute the necessary SQL statements and confirm RLS behavior.
2. Seed minimal data: one category, one product, one order + item, a couple of submissions to test moderation.

## Frontend Wiring (Repository)

* Confirm hooks usage inside components only; fix any invalid hook calls (e.g., ensure `useStore()` is declared inside component body).

* Products: complete create/update/delete flows and refresh lists; confirm audit logs written.

* Orders: status update and item detail fetch; confirm audit logs written.

* Users: load from `profiles` and `admins`; role toggle writes to `admins` and logs.

* Moderation: approve/reject/edit submissions; search/filter; log actions with before/after.

* Settings: persist sections to `public.settings`; log changes with admin ID and JSON diff.

* Reports: list recent `audit_logs` and support CSV export.

* Dashboard: show KPIs from products/orders/submissions/logs; ensure components are responsive and accessible.

## Validation, Confirmations, Errors

* Ensure inline validation for forms (name/email/price/status) and confirm dialogs for destructive actions (delete product, role changes, bulk moderation).

* Show clear feedback (success toast, error banner); expose error messages from Supabase when safe.

## Bulk Operations & Table Utilities

* Multi-select rows for delete/archive/role assignment/approve/reject — with confirmation and per-resource logs.

* Add search/filter/sort for each table; persist filters in URL params and restore on load.

## Accessibility & Responsiveness

* Keyboard navigation and focus management for modals; ARIA labels and role attributes.

* Responsive layout in Admin pages; table columns collapse gracefully.

## Testing

* Unit tests for validation and utils.

* Integration tests for RBAC flows and audit logging (mock Supabase or use test project).

* Playwright MCP e2e: admin login → perform CRUD/moderation/settings/report export → assert UI changes and logs present.

## Deployment Readiness

* Verify RLS denies non-admin access and allows admin operations.

* Check settings writes do not reveal secrets; restrict sensitive configuration to server-side channels.

* Confirm error paths and retries behave appropriately.

## Execution Plan

1. Apply SQL + RLS for all tables; seed minimal data.
2. Verify env and session; fix any hook violations.
3. Complete module implementations and logging; wire bulk ops and table utilities.
4. Run automated e2e tests; fix failures.
5. Deliver admin documentation (usage, permissions, operations).

## Outcome

* Admin panel fully works end-to-end with secure RBAC, robust logging, responsive UI, and comprehensive table controls.

* Ready for production testing and deployment.

