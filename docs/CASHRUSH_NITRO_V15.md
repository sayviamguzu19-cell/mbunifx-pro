# CASHRUSH NITRO V15

## What changed

- Added an authenticated VIP access-code entry to the account page.
- Added a Supabase RPC, `public.crn_redeem_vip_code(p_code)`, for atomic one-time redemption.
- The database stores only a SHA-256 hash of each issued code, not the raw code.
- Redemption is limited to the signed-in user. A successful code grants a 14-day VIP access entitlement.
- Added optional expiry timestamps for unused codes and active entitlements.
- The account page displays an entitlement expiry date when one is present.
- Codes are not saved in localStorage. The browser sends the code only to the authenticated Supabase RPC over HTTPS.

## Apply the database update

1. Open the SQL Editor in the Supabase project you own.
2. Run the complete `supabase/cashrush_nitro_schema.sql` file from this branch. It is written to be re-runnable for the existing CASHRUSH tables and policies.
3. Confirm the function `public.crn_redeem_vip_code(text)` exists and is executable by the `authenticated` role.
4. Set the Supabase Auth Site URL and Redirect URLs to the deployed HTTPS CASHRUSH/MBUNIFX origin.

The RPC uses the `pgcrypto` extension in the `extensions` schema for SHA-256. The function is `SECURITY DEFINER`, has a fixed search path that excludes the writable `public` schema, checks `auth.uid()`, performs a conditional update so a code can be redeemed only once, and updates the entitlement in the same database transaction. Raw codes are never written to a table.

## Issuing a code safely

- Generate a high-entropy random code outside the browser and outside the public repository.
- Calculate SHA-256 over the lowercase, trimmed code and store only the lowercase hex digest in `vip_activation_codes.code_hash`. The SQL extension function is `extensions.digest(lower(trim(code)), 'sha256')`; the matching hex conversion is `encode(..., 'hex')`.
- Insert the hash through the trusted Supabase SQL Editor or a future restricted admin tool. Set `expires_at` if the unused code itself should expire.
- Deliver the plaintext code privately to its intended player. Never commit a real code, hash-generation secret, service-role key, or database password to GitHub.
- Do not let normal players read or write `vip_activation_codes`; the existing grants keep that table inaccessible to the browser role.

## Safety boundaries

- VIP code redemption is not a payment flow. It does not accept money, add funds, create a cash balance, or enable withdrawals or payouts.
- The `$5.00 SIM USD` practice wallet remains simulated and client-editable. It must never be reused as a financial ledger.
- The proposed real `$5.00 USD` deposit remains disabled.
- Do not grant VIP based on a browser-provided payment claim. A future paid entitlement would require a verified payment provider, server-side checkout creation, signed webhook verification, an idempotent ledger, refunds/disputes handling, fraud controls, a funded rewards model, and Kenyan legal/compliance review.
- Any future VIP-protected server endpoint must check both `status = 'active'` and `expires_at IS NULL OR expires_at > now()`; hiding a button in the browser is not access control.

## Verification in this pass

- Parsed the updated account page's inline JavaScript successfully with the JavaScript runtime parser.
- Reviewed the SQL for authenticated-user checks, fixed search path, hash-only storage, single-use conditional update, and transactionally coupled entitlement activation.
- Did not run the SQL against the live Supabase project because no database connection or project-admin access is available in this run.
- Did not perform live email confirmation, login, code redemption, Android gameplay, or a full Rsbuild production build.
