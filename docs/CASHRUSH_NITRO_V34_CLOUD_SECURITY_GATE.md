# CASHRUSH NITRO V34 — Cloud Profile Security Gate

Status: repository inspection and implementation gate; no live Supabase changes performed.

## Repository facts checked on 2026-12-23

- The feature branch game is `public/cashrush/game/index.html`, currently labelled V33.
- Its child-to-parent message is `CRN_PROGRESS` and contains only `best_score`, `total_practice_coins`, and `selected_car`.
- The game sends progress to `location.origin`, refuses opaque-origin communication, and does not send its local SIM wallet in the progress payload.
- The feature-branch `package.json` does not declare `@supabase/supabase-js`.
- The profile migration exists at `supabase/migrations/20261217_cashrush_account_isolation_v1.sql`; it has owner-keyed RLS policies and excludes the SIM wallet.
- The expected parent entry files `src/App.tsx` and `src/App.jsx` are not present at those paths. Default-branch code search did not find a Supabase client or CASHRUSH parent message handler. This does not prove no alternative entry point exists.

## Security decisions

1. Do not add Supabase credentials or password handling to the static game HTML.
2. The MBUNIFX parent app must own Supabase Auth and database calls.
3. The only browser-exposed key may be the project's publishable/anon key; never expose service-role or database credentials.
4. Parent message handling must check both `event.origin === location.origin` and `event.source === iframe.contentWindow`.
5. Derive `user_id` from the active Supabase session, never from an iframe payload.
6. Treat scores and practice coins as untrusted game metadata. They must not drive payouts, prizes, deposits or any real-money entitlement.
7. Keep the $5.00 SIM USD practice display device-local and completely outside the profile table.

## Required parent implementation

Install a reviewed, pinned `@supabase/supabase-js` v2 dependency using the repository package manager so both `package.json` and its lockfile change together. Do this only after identifying the actual Rsbuild entry point and account/auth state owner.

Parent auth flow:
- Sign up with `supabase.auth.signUp({ email, password })`.
- Sign in with `supabase.auth.signInWithPassword({ email, password })`.
- Sign out with `supabase.auth.signOut()`.
- Never send the password to the iframe, localStorage, game messages, logs or analytics.
- On auth change, cancel pending profile writes before switching identity.
- Query or upsert only `cashrush_player_profiles`, deriving `user_id` from `session.user.id`.
- On sign-out, clear parent profile state and send a validated reset message to the game.

## Acceptance test gate

Do not show “cloud connected” until all tests pass against a non-production Supabase test project:

- Apply the current migration to a clean test database.
- Create two Auth users, A and B.
- As A, insert/read/update A's profile.
- As B, verify A's profile is invisible and cannot be updated.
- Verify anonymous requests cannot read or write.
- Verify a user cannot insert/update a row with another user's UUID.
- Verify unknown car values, negative values, non-integers and oversized values are rejected by the parent validator before database writes.
- Verify malformed messages, wrong origins and messages from a different window source are ignored.
- Sign out A and immediately sign in B; verify no A profile or pending write leaks into B's session.
- Confirm passwords, access tokens, service-role keys and SIM wallet values are absent from iframe messages and profile rows.

Use Supabase's current RLS guidance for explicit grants plus per-operation policies, and add pgTAP tests once the repository's test helpers/CI conventions are identified.

## Current blocker and next action

The actual parent account/auth entry point has not yet been identified in the feature branch, and the migration has not been applied to the live Supabase project. Do not guess a parent file or report cloud sync as implemented. Next, inspect the repository root and app routing/auth modules, then integrate the client in the real auth owner and test on a separate Supabase project.

## Wallet and payments boundary

The $5.00 SIM USD is fictional practice UI only, not a deposit, balance held for the player, prize or withdrawable amount. Do not enable payment buttons. Real payments require a verified provider, server-side ledger and webhook verification, idempotency and reconciliation, fraud controls, funded rewards model, and legal/compliance review.
