# CASHRUSH NITRO Account Isolation V1

## What this migration adds
- One `cashrush_player_profiles` row per Supabase Auth user.
- Per-user best score, total practice coins and selected arcade car.
- A clearly labelled `demo_wallet` with fixed `SIM USD` label and non-negative database constraint.
- Row Level Security (RLS) for authenticated users only.
- No browser delete permission and no anonymous access.

## Apply
1. Confirm the intended Supabase project is the MBUNIFX.PRO/CASHRUSH project.
2. Back up or otherwise confirm the database's normal recovery path.
3. Open Supabase Dashboard → SQL Editor.
4. Run `20261217_cashrush_account_isolation_v1.sql`.
5. Confirm the table exists and RLS is enabled.
6. Test with two separate confirmed test accounts.

## Isolation test
- Sign in as account A; insert and read only A's `user_id` row.
- Sign in as account B; verify B cannot select A's row.
- Attempt to insert/update a row with A's user ID while signed in as B; expect RLS rejection.
- Verify anonymous access is denied.
- Verify a user cannot delete a profile through the browser role.
- Verify the unique primary key prevents duplicate profiles.

## Important integration boundary
This is a database foundation, not a completed cloud-sync feature. The current static game explicitly says account sync is not connected and must continue doing so until a reviewed client integration is implemented and tested. Do not add passwords, service-role keys, or payment secrets to `index.html`.

The `demo_wallet` is deliberately user-editable practice data. RLS isolates one player's row from another, but it does not make the value authoritative or tamper-proof. Never use it for real deposits, purchases, rewards, transfers, withdrawals or payouts. A future real-money product requires a separate server-controlled ledger and verified provider/webhook reconciliation, fraud controls, funded rewards and legal/compliance review.

## Not yet verified
- Migration has not been run against the live Supabase project.
- Supabase Auth signup/login and RLS tests have not been executed.
- Game UI is not yet wired to this table.
- Android browser play test and production build remain outstanding.
