# CASHRUSH NITRO V15

## What changed

- Added an authenticated VIP access-code entry to the account page.
- Added a Supabase Edge Function, `redeem-vip-code`, plus a service-role-only database RPC for atomic one-time redemption.
- The database stores only a SHA-256 hash of each issued code, not the raw code.
- Redemption is limited to the signed-in user. A successful code grants a 14-day VIP access entitlement.
- Added optional expiry timestamps for unused codes and active entitlements.
- The account page displays an entitlement expiry date when one is present.
- Codes are not saved in localStorage. The browser sends the code only to the authenticated Edge Function over HTTPS. The Edge Function verifies the user's access token, hashes the code server-side, and calls the database RPC with the service-role key held only in Supabase's server environment.

## Apply the database update

1. Open the SQL Editor in the Supabase project you own.
2. Run the complete `supabase/cashrush_nitro_schema.sql` file from this branch. It is written to be re-runnable for the existing CASHRUSH tables and policies.
3. Deploy `supabase/functions/redeem-vip-code/index.ts` with the Supabase CLI or your Supabase deployment workflow.
4. Set the Supabase Auth Site URL and Redirect URLs to the deployed HTTPS CASHRUSH/MBUNIFX origin.

The Edge Function verifies the Supabase session with `auth.getUser(token)`, hashes the normalized code using Web Crypto, and never logs or stores the raw code. Its service-role key remains server-side. The database function is `SECURITY DEFINER`, uses an empty search path with fully-qualified object names, is executable only by `service_role`, performs a conditional update so a code can be redeemed only once, and updates the entitlement in the same database transaction. Raw codes are never written to a table.

## Issuing a code safely

- Generate a high-entropy random code outside the browser and outside the public repository.
- Calculate SHA-256 over the lowercase, trimmed code and store only the lowercase hex digest in `vip_activation_codes.code_hash`. Use a trusted local tool or admin workflow to generate the SHA-256 hex digest; never store plaintext codes in the database or repository.
- Insert the hash through the trusted Supabase SQL Editor or a future restricted admin tool. Set `expires_at` if the unused code itself should expire.
- Deliver the plaintext code privately to its intended player. Never commit a real code, hash-generation secret, service-role key, or database password to GitHub.
- Do not let normal players read or write `vip_activation_codes`; the existing grants keep that table inaccessible to the browser role. The redemption RPC is granted only to `service_role`, not to `anon` or `authenticated`.

## Safety boundaries

- VIP code redemption is not a payment flow. It does not accept money, add funds, create a cash balance, or enable withdrawals or payouts.
- The `$5.00 SIM USD` practice wallet remains simulated and client-editable. It must never be reused as a financial ledger.
- The proposed real `$5.00 USD` deposit remains disabled.
- Do not grant VIP based on a browser-provided payment claim. A future paid entitlement would require a verified payment provider, server-side checkout creation, signed webhook verification, an idempotent ledger, refunds/disputes handling, fraud controls, a funded rewards model, and Kenyan legal/compliance review.
- Any future VIP-protected server endpoint must check both `status = 'active'` and `expires_at IS NULL OR expires_at > now()`; hiding a button in the browser is not access control.

## Edge Function configuration

- Set the Edge Function secret `CASHRUSH_ALLOWED_ORIGINS` to a comma-separated exact allowlist of the deployed HTTPS origins, for example the production MBUNIFX domain and the Cloudflare Pages origin actually in use. Add localhost only for local development.
- Supabase supplies `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` to deployed Edge Functions. Confirm these exist in the function environment; never copy the service-role key into the browser or GitHub.
- Add rate limiting at the gateway or a persistent server-side attempt counter before public release. Use high-entropy codes and do not publish sample plaintext codes.

## Verification in this pass

- Parsed the updated account page and existing arcade game's inline JavaScript successfully with the JavaScript runtime parser.
- Reviewed the SQL for authenticated-user checks, fixed search path, hash-only storage, single-use conditional update, and transactionally coupled entitlement activation.
- Confirmed the account page calls the Edge Function, the database RPC is granted only to `service_role`, and the previous browser-callable `crn_redeem_vip_code(text)` signature is dropped by the schema update.
- Did not run the SQL against the live Supabase project because no database connection or project-admin access is available in this run.
- Did not perform live email confirmation, login, code redemption, Android gameplay, or a full Rsbuild production build.


## V16 update — redemption rate limiting

The V16 schema adds a server-only attempt counter. The Edge Function validates the Supabase session first, then calls an atomic service-role-only RPC before parsing or hashing the submitted code. Each account is limited to five redemption attempts per 15-minute window; excess requests receive HTTP 429. The counter table has RLS enabled and no browser-role grants. Apply the updated complete SQL file before deploying the updated Edge Function. This is a basic per-account throttle, not a complete abuse-prevention system; add gateway/IP-based throttling and monitoring before public launch.
