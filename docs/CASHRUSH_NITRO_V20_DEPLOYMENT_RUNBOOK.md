# CASHRUSH NITRO — V20 deployment and verification runbook

This runbook is for the existing MBUNIFX.PRO repository and Supabase project. It does not enable real-money features.

## Current architecture

- Static account/game UI: `public/cashrush/index.html` and `public/cashrush/game/index.html`.
- Email/password authentication: Supabase Auth in the account page.
- Practice progress: `player_progress`, protected by per-user RLS policies.
- VIP access: the `redeem-vip-code` Edge Function validates the caller's access token, checks the per-user attempt limit, hashes the one-time code in the server runtime, and calls a service-role-only RPC.
- Practice wallet: `demo_wallet` is simulated progress, not a financial ledger. Browser-submitted progress is user-editable and MUST NOT be treated as proof of deposits, earnings, rewards, or amounts payable.

## Deploy to the Supabase project you control

1. In Supabase Dashboard, open the project whose URL matches the URL entered in the CASHRUSH account setup. Confirm it is the intended project before running SQL.
2. Open **SQL Editor** and run the complete `supabase/cashrush_nitro_schema.sql` file from this branch. Review any SQL error; do not assume a partial run succeeded.
3. From a trusted local development environment with Supabase CLI authenticated to that project, link the project and deploy the function:

```sh
supabase link --project-ref declofaqdlqtgbtjyorn
supabase functions deploy redeem-vip-code
```

4. In **Edge Functions → Secrets**, set `CASHRUSH_ALLOWED_ORIGINS` to the exact HTTPS origins that host the account page, comma-separated if there is more than one. Example format only: `https://your-production-host.example,https://your-preview-host.example`. Do not include paths or trailing slashes.
5. Confirm the platform-provided `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` are available to the function runtime. Never paste the service-role key into HTML, browser storage, Cloudflare public variables, or Git.
6. In Supabase Auth URL Configuration, set the production Site URL and add the exact HTTPS preview/production callback URLs used by this page. Enable email confirmation if required by your account policy.

## Safe smoke tests

Use two test accounts you control and no real payment information.

- On the HTTPS preview, connect using the Supabase Project URL and the public publishable/anon key only.
- Create account A; complete email confirmation; sign in; sign out; sign back in.
- Create account B in a separate browser profile. Confirm B cannot read A's progress or VIP entitlement.
- Save progress as A, sign out, sign in as B, then sign back in as A and verify the correct account's progress returns.
- With a disposable test VIP code inserted as a SHA-256 hash by an administrator-only process, redeem it once as A. Confirm the second redemption fails and B cannot reuse it.
- Make six invalid redemption attempts in the same 15-minute window for a test account. The sixth should be rejected by the database throttle. Also test an unapproved Origin; it must receive 403.
- Check Edge Function logs for errors, but never log raw VIP codes, passwords, access tokens, or service-role credentials.
- On Android, test steering buttons, swipe, nitro, Auto Drive, pause/resume, tab switching, crash, restart, and wallet labelling.

## Known limitations / release gates

- No evidence in this repository alone proves that the SQL has been run or the Edge Function deployed. Verify both in the Supabase dashboard and with the smoke tests above.
- The browser currently submits practice progress, including `demo_wallet`; a user can alter those values. This is acceptable only because the balance is visibly SIM USD and has no cash value. Do not use it for prizes or payouts.
- Before any funded rewards or money movement, build a separate server-authoritative ledger. Never accept wallet amounts from the browser. Verify payment-provider webhooks server-side, make ledger writes idempotent, add fraud/abuse monitoring, refunds/disputes controls, funded reward reserves, and obtain Kenyan legal/compliance review.
- The proposed $5.00 starting deposit is informational only. There is no checkout, deposit, withdrawal, cash redemption, or payout implementation.
- Do not merge to production until the full MBUNIFX build, Android checks, Supabase auth tests, RLS isolation tests, and VIP rate-limit tests pass.

## Rollback

If VIP redemption behaves unexpectedly, disable the `redeem-vip-code` Edge Function or remove its allowed origins while investigating. Do not weaken RLS or grant browser roles access to the service-role-only RPC as a workaround.
