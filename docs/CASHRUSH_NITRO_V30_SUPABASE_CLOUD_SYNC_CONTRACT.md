# CASHRUSH NITRO V30 — Supabase Cloud Sync Integration Contract

Status: implementation plan and safe client contract; not deployed.

## Verified current state (2026-12-18)
- The game at `public/cashrush/game/index.html` is a standalone script and stores practice values in browser localStorage keys `crn_v10_*`.
- It exposes `currentProgress()` and sends `CRN_PROGRESS` to its same-origin parent.
- It has no Supabase client, no sign-in UI and no authenticated cloud-save request.
- The V29 migration creates `cashrush_player_profiles` with RLS, keyed by `auth.users.id`. V33 removes the simulated wallet from this cloud schema.
- The migration has not been applied to the live Supabase project; no account-isolation test has been run.

## Required integration sequence

1. Load Supabase JS v2 from a pinned, approved dependency in the MBUNIFX application (not by embedding credentials in the game HTML).
2. Configure only the project URL and publishable/anon key in the application. Never put a service-role key, database password, payment secret or provider webhook secret in browser code.
3. Use Supabase Auth email/password methods in the parent account UI. The password is sent directly to Supabase Auth over HTTPS; never post it to the iframe, localStorage, game messages, analytics or logs.
4. Keep the game iframe same-origin with the parent. After auth resolves, the parent reads the session and sends only a non-secret account state message (e.g. signed-in status and a display label). Do not send access tokens to the game.
5. Parent performs profile reads/writes through the Supabase client using the current session. RLS must remain the authority for user isolation.
6. On sign-in, select the current user's profile. If absent, insert a row using the authenticated user's ID. If present, restore gameplay fields. Never accept a user_id supplied by the iframe as authorization.
7. On progress messages, validate type, finite non-negative integers, allowed car enum and reasonable payload bounds. Debounce writes and persist only while the same authenticated session remains active. Parent derives user_id from the session, not from the message.
8. On sign-out or account switch, stop pending writes, clear the in-memory profile and reset the game iframe's user-specific state before another user signs in.

## Suggested parent-side data access

The parent may use the public client:
- `supabase.auth.getSession()`
- `supabase.auth.signUp({ email, password })`
- `supabase.auth.signInWithPassword({ email, password })`
- `supabase.auth.signOut()`
- `supabase.from('cashrush_player_profiles').select(...).maybeSingle()`
- `supabase.from('cashrush_player_profiles').upsert(profile, { onConflict: 'user_id' })`

For inserts/updates, construct the row in the parent:
`{ user_id: session.user.id, best_score, total_practice_coins, selected_car }`.
Treat every field as practice/gameplay data. The browser can be modified by its owner; scores and coins are unverified gameplay metadata, not proof of skill, payment, winnings or money owed. The `$5.00 SIM USD` wallet stays device-local and is not synchronized. If anti-cheat matters for leaderboards, move score validation to a server-side trusted service and treat client scores as unverified until checked.

## Same-origin message contract

Allowed child-to-parent message:
`{ type: 'CRN_PROGRESS', progress: { best_score, total_practice_coins, selected_car } }`

Parent must:
- check `event.origin === location.origin`;
- check `event.source === gameIframe.contentWindow`;
- validate and clamp all fields;
- ignore messages when no authenticated session exists;
- never accept account IDs, roles, wallet authority, payment state or tokens from the child.

Do not use wildcard `postMessage` targets. A message from the iframe is untrusted input even when same-origin.

## Account isolation acceptance tests

- Account A signs up, creates profile, saves score and car.
- Account B signs up in a separate browser session and cannot read or update A's row.
- A signs out; all A-specific UI and pending writes are cleared.
- B signs in; only B's profile appears.
- A forged child message with a different user_id, negative values, NaN, huge values or unknown car is rejected/clamped by the parent.
- Anonymous requests cannot read or write profiles.
- Expired sessions cannot save; refresh and re-check the session before resuming writes.
- Passwords and service-role keys are absent from HTML, iframe messages, localStorage and logs.

## Wallet boundary

The starting `$5.00 SIM USD` is a game-only demo number stored locally on the device. It is deliberately excluded from cloud profiles. The profile table is not a financial ledger. Users can tamper with browser data; this is acceptable only because the value has no cash value and cannot be transferred, purchased, redeemed or withdrawn. Do not use it to calculate real rewards or deposits.

A real-money feature remains blocked until a verified payment provider, server-controlled double-entry ledger, signed webhook verification/idempotency, reconciliation, fraud/abuse controls, funded reward model and legal/compliance review are complete. Deposit and withdrawal UI must remain disabled.

## Next concrete implementation step

Wire the parent MBUNIFX account UI to Supabase Auth and this profile table, then connect the iframe message contract with origin/source checks. Apply V29 migration to the intended Supabase project first and run the two-account tests before enabling cloud-sync status in the UI.


## V33 hardening update (2026-12-21)

- The game `CRN_PROGRESS` payload no longer includes `demo_wallet`.
- Cloud restore updates best score, total practice coins and selected car only; it cannot overwrite the local SIM wallet.
- The V29 SQL migration has been amended to omit `demo_wallet` and `wallet_label` entirely. Apply this current migration to a fresh/unmigrated database. If an older version was already applied, use a separate reviewed `ALTER TABLE ... DROP COLUMN` migration after confirming no production dependency exists.
- This is a client-side trust boundary improvement, not anti-cheat: scores and coin counts remain user-editable and must not determine real rewards.
