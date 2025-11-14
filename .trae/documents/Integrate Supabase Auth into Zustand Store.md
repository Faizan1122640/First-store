## Overview
- Add Supabase auth to the existing `zustand` store, replace mocked login/register/logout, hydrate session on app start, and keep UI in sync via auth state subscriptions.

## Prerequisites
- Ensure `@supabase/supabase-js` is installed (present in `c:\Users\Faizan\Desktop\New folder (4)\package.json:16`).
- Add env vars to `.env`:
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_ANON_KEY`

## Supabase Client
- Create `src/lib/supabase.ts` exporting a client:
  - `createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY)`
- Import this client wherever auth calls are needed.

## Store Enhancements
- File: `c:\Users\Faizan\Desktop\New folder (4)\src\store\useStore.ts:1–185` (Zustand)
- Extend store to support auth lifecycle:
  - Add `authLoading: boolean` and `setAuthLoading(authLoading: boolean)`.
  - Keep `user` and `isAuthenticated` (already present at `useStore.ts:6–8, 48–49`).
  - Ensure `setUser(user | null)` updates `isAuthenticated` (`useStore.ts:62`).

## App Bootstrap & Session Hydration
- File: `c:\Users\Faizan\Desktop\New folder (4)\src\App.tsx:1–59`
- On mount (`useEffect` near top-level component), perform:
  - `const { data: { session } } = await supabase.auth.getSession()`
  - If `session?.user`, call `setUser(session.user)`; otherwise `setUser(null)`.
  - Subscribe: `supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null))`.
  - Toggle `authLoading` during hydration to prevent flicker.

## Login Flow (Replace Mock)
- File: `c:\Users\Faizan\Desktop\New folder (4)\src\pages\LoginPage.tsx:33–186`
- On submit, call `supabase.auth.signInWithPassword({ email, password })`.
- Handle `error`; on success, use `data.user` to `setUser` and navigate to `/account`.
- Remove the demo `setUser` mock currently at `LoginPage.tsx:16–31`.

## Register Flow (Replace Mock)
- File: `c:\Users\Faizan\Desktop\New folder (4)\src\pages\RegisterPage.tsx:55–238`
- On submit, call `supabase.auth.signUp({ email, password })` (optionally pass `data` for user metadata).
- Handle `error`; if session is returned, `setUser(data.user)` and navigate; if email confirmation is required, show a confirmation notice.
- Remove the demo `setUser` mock currently at `RegisterPage.tsx:29–53`.

## Logout Flow
- File: `c:\Users\Faizan\Desktop\New folder (4)\src\pages\AccountPage.tsx:143–149`
- Replace the sign-out handler with `await supabase.auth.signOut()` and then `setUser(null)`.

## Header & Conditional UI
- File: `c:\Users\Faizan\Desktop\New folder (4)\src\components\Header.tsx:57–74`
- Continue using `user` from the store to toggle Account/Login links; this will now reflect Supabase session.

## Optional: Route Guard
- Implement a `RequireAuth` wrapper component that reads `isAuthenticated` from the store and renders either children or `Navigate` to `/login`.
- Wrap protected routes (e.g., `/account`) in `c:\Users\Faizan\Desktop\New folder (4)\src\App.tsx:39–50`.

## Error & Loading UX
- Surface auth `error.message` in Login/Register pages.
- Use `authLoading` to gate rendering of protected content during initial hydration.

## Security Notes
- Do not log or expose `VITE_SUPABASE_ANON_KEY` or session details.
- Rely on Supabase-managed session; no manual token storage is required unless you call your own backend.

## Verification
- Start the app, test:
  - Login with a valid Supabase user → redirected to `/account`, `Header` shows account.
  - Refresh → session persists; `authLoading` prevents flicker.
  - Logout → `user` becomes `null`, redirected or UI updates accordingly.
  - Register flow behaves per Supabase email confirmation settings.

## Deliverables
- `src/lib/supabase.ts` client.
- Updated `useStore.ts` with `authLoading` and robust `setUser`.
- Rewired Login/Register/Logout pages to Supabase.
- Optional `RequireAuth` and protected route usage in `App.tsx`.