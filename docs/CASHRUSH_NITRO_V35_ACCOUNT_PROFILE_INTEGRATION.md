# CASHRUSH NITRO V35 — Account/Profile Integration Checkpoint

Date: 2026-12-24

## Verified repository layout

The feature branch contains a dedicated CASHRUSH account/launcher page at `public/cashrush/index.html`, with the playable child game at `public/cashrush/game/index.html`. The MBUNIFX React application entry is `src/app/App.tsx`; the earlier V34 statement that the parent entry point could not be found was incomplete.

The standalone CASHRUSH page already contains email/password Supabase Auth UI (Supabase JS v2 loaded from jsDelivr), password reset, session display, VIP code redemption and an iframe host. It uses only a user-supplied public publishable/anon key; no service-role key is requested.

## V35 changes committed

1. Updated `public/cashrush/index.html` to use the actual migration table `public.cashrush_player_profiles` instead of the unrelated legacy `player_progress` table.
2. Removed every `demo_wallet` field from profile reads, writes, local/cloud merge logic and iframe progress handling. The game's $5.00 SIM USD remains local to the game and cannot be synchronized to Supabase.
3. Profile payload is limited to `best_score`, `total_practice_coins`, and `selected_car`; `user_id` is supplied by the signed-in Supabase session in the parent page, never by the iframe.
4. Added a same-origin-only parent-to-iframe message helper; wildcard target origin is not used.
5. On sign-out and account switching, the parent sends `CRN_CLEAR_PROFILE` to clear the previous local game profile before restoring the next account's progress.
6. Parent message listener continues to verify both `event.source === iframe.contentWindow` and `event.origin === location.origin`.

## Database alignment

The parent now targets the existing migration:
`supabase/migrations/20261217_cashrush_account_isolation_v1.sql`

That migration creates `cashrush_player_profiles`, enables and forces RLS, grants authenticated select/insert/update only, and scopes rows to `auth.uid() = user_id`. It intentionally excludes the SIM wallet.

## Remaining verification gates

- The migration has not been applied or tested against the live Supabase project in this run.
- Verify the configured Supabase project has the migration applied and email confirmations/allowed redirect URLs configured.
- Test two separate Auth users (A and B): A's score/car must be invisible and uneditable by B.
- Verify sign-out/account switch clears A's local game state before B's restore; verify the game iframe and launcher are served from the same HTTPS origin.
- Run the Rsbuild production build and Android/mobile browser test.
- Review VIP code redemption separately; a VIP entitlement is access control, not a payment or deposit.
- Do not add a deposit button or a financial wallet. The proposed $5.00 starting deposit is not active. A future real-money feature requires a verified payment provider, server-created checkout, signed webhook verification, idempotent server-side ledger/reconciliation, fraud controls, funded rewards model, and legal/compliance review.

## Current truth

Email/password UI and Supabase Auth calls exist in the standalone CASHRUSH launcher, but live authentication and cloud profile isolation are not certified until the above test gates pass. The $5.00 SIM USD is device-local practice UI only, not cash, a deposit, earnings, or a payout entitlement.
