# CASHRUSH NITRO V21 — wallet trust boundary audit

## What the current implementation means

The current `player_progress.demo_wallet` is a **simulated practice value only**. It is initialized to 5.00 SIM USD and the game awards simulated increments when practice coins are collected. It is not a deposit balance, stored-value account, liability, reward pool, or withdrawal entitlement.

The current RLS policy allows a signed-in user to update their own `player_progress` row, including `demo_wallet`, `best_score`, and `total_practice_coins`. That is acceptable only while these fields remain non-monetary practice statistics. A user can alter browser state or send a direct database update; therefore none of these values may be used to calculate cash prizes, deposits, withdrawals, VIP purchases, or financial eligibility.

## Release guardrails

- Keep the UI label `SIM USD` and `DEMO ONLY` adjacent to the value.
- Do not label the field simply as `USD balance`, `cash`, `earnings`, or `withdrawable`.
- Do not add payment buttons that imply a working payment flow.
- Never trust a client-submitted wallet amount, coin count, score, selected car, or VIP status for a financial decision.
- Keep VIP entitlements server-controlled; browser access is read-only.
- Do not place Supabase service-role credentials, payment secrets, or passwords in HTML, JavaScript bundles, Git history, or client environment variables.

## If a real-money product is ever considered

Treat it as a separate backend project, not an upgrade to `demo_wallet`:

1. Select and verify a payment provider that supports the intended country, currency, merchant, and product.
2. Complete legal/compliance review and define a funded rewards model before accepting funds or promising payouts.
3. Create a separate server-only financial ledger with immutable entries, integer minor-unit amounts, currency codes, idempotency keys, and explicit transaction states.
4. Credit deposits only from verified provider webhooks after signature verification and server-side reconciliation. Never credit from a browser success redirect.
5. Enforce authorization, limits, duplicate-event protection, audit logs, reconciliation, fraud monitoring, and operational review on the server.
6. Keep the practice wallet physically and logically separate from the financial ledger. Never migrate `demo_wallet` values into real balances.

## Current backend observations

- `player_progress` has row-level ownership policies, but its practice fields are user-editable by design.
- `vip_entitlements` is readable by the owning authenticated user and has no client write policy.
- `vip_activation_codes` and `vip_redemption_attempts` have RLS enabled and no client access grants.
- VIP redemption validates the access token, checks a server-side per-account throttle, hashes the code in the Edge Function, and calls a service-role-only RPC.
- These are source-code observations only. They do not prove that the SQL has been applied or that the Edge Function is deployed.

## Next verification sequence

1. Confirm the intended Supabase project URL and public anon/publishable key in the hosting environment.
2. Apply the schema to that project and inspect RLS/grants in the Supabase dashboard.
3. Deploy the VIP Edge Function with exact production HTTPS origins and server-only secrets.
4. Test two independent accounts: signup, email confirmation, login, own-row read/write, cross-account denial, logout, and session expiry.
5. Test VIP redemption: valid code once, same code again, invalid code, six attempts within 15 minutes, and unavailable throttle RPC.
6. Run the complete MBUNIFX production build and test the embedded game on Android before promoting the branch.

**Status:** No real-money deposit, withdrawal, or payout is implemented or enabled. The $5.00 starting value remains $5.00 SIM USD for practice only.
