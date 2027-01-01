# CASHRUSH NITRO V14

## Changes in this pass

- Tuned the traffic collision hitbox from 42x72 to 34x58 canvas pixels so a car must overlap more closely before a crash is registered.
- Added a one-time **NEAR MISS** award: when traffic passes close without a collision, the player earns +75 practice score.
- Near-miss awards affect score only. They do not add coins, change the SIM USD wallet, or create any redeemable value.
- Updated the mobile steering instructions to explain the near-miss rule.
- Removed the unconfirmed hard-coded Supabase project URL and publishable key from the static account page. Previously saved local project settings can still be loaded on that device; otherwise the player must enter the URL and publishable key for a Supabase project they control.
- Added an explicit warning not to put a `service_role` key in the browser.

## Account and wallet safety

- Email/password continues to use Supabase Auth directly. Passwords are not written to localStorage, the iframe, or the progress table.
- Supabase project URL and public publishable key are configuration, not authentication credentials for the player. The public key is not a service-role secret.
- The starting `$5.00 SIM USD` balance and all practice coin totals remain simulated, client-editable practice data. They are not real funds, deposits, earnings, or withdrawable balances.
- The proposed `$5.00 USD` starting deposit remains disabled. No payment provider, checkout, deposit, withdrawal, or payout endpoint is connected.
- The browser writes only the per-user practice progress table under its existing Row Level Security policies. It is not a trusted financial ledger.

## Verification performed

- Compiled all inline JavaScript blocks from the updated game and account HTML using the JavaScript runtime parser: passed.
- Confirmed the near-miss path only increments practice score and does not touch the wallet or coin counters.
- Confirmed the static account page no longer embeds a default Supabase project URL or public key.
- Confirmed the account page still sends passwords directly to Supabase Auth and does not write them to localStorage.
- This is source-level validation only. No live Android browser session, live Supabase Auth test, or full MBUNIFX Rsbuild build was run in this pass.

## Deployment status and next step

These updates are on `feature/mbunifx-14-sections`, not production. Pull request #1 remains a draft. Configure the exact Supabase project URL and publishable key you control, set its Auth Site URL and allowed Redirect URLs to the deployed HTTPS origin, run `supabase/cashrush_nitro_schema.sql`, and test signup, email confirmation, logout/login persistence, and progress isolation with two test accounts. Then run the full Rsbuild build and test the game on an Android phone.

Before any real-money feature is considered, require a verified payment provider, server-created checkout, signed webhook verification, an idempotent server-side ledger, fraud controls, a funded rewards model, and Kenyan legal/compliance review.


## Repository configuration safety

- Added a root `.gitignore` for local `.env` files, Cloudflare `.dev.vars`, dependency folders and build output.
- Added `.env.example` containing placeholders only. Never paste a service-role key or provider secret into this template.
- Repository inspection also found a populated `GD_API_KEY` in the public default-branch `.env` file. Treat that key as exposed: restrict/rotate it in Google Cloud and move required deployment values into Cloudflare Pages environment settings. The tracked default-branch `.env` was not deleted in this pass because the current Pages build's dependency on those values has not been verified.
