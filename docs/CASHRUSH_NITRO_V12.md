# CASHRUSH NITRO V12

## Changes
- Extracted the arcade game from the account page's large inline `srcdoc` into `public/cashrush/game/index.html`. The account page now loads the same-origin game file, making future updates easier to maintain.
- Added touch/pen swipe steering: swipe left or right across the road to change one lane. Existing hold controls and optional Auto Drive remain available.
- Added an accessible live status region for race events.
- Preconfigured the previously shared Supabase project URL and public publishable client key; account connection now starts automatically on HTTPS and refuses account actions on insecure file previews.
- Normalized and capped practice-only progress values received from the game before cloud sync.
- Fixed a cloud-save race: progress updates arriving while a save is in flight are queued and the newest snapshot is saved rather than silently skipped.
- Kept the wallet labelled SIM USD. The proposed USD 5.00 deposit remains inactive; no payment or withdrawal endpoint was added.

## Verification in this run
- Recovered the embedded game HTML and repaired six malformed placeholders in the existing inline copy.
- Parsed the standalone game JavaScript and account-page JavaScript successfully before committing.
- Confirmed the account page now points to `./game/index.html` and no longer embeds the large game document.

## Still required before public release
- Run the full MBUNIFX build and test on a real Android browser.
- Confirm the preconfigured Supabase project is the intended project, set its Auth Site URL and allowed Redirect URLs to the actual deployed HTTPS domain, and run the supplied SQL schema.
- Test signup, email confirmation, password reset, logout/login persistence and account isolation with two test accounts.
- Keep real deposits/withdrawals disabled until a verified provider, server-side signed webhooks, immutable ledger, fraud controls, funded rewards model and Kenyan legal/compliance review are complete.
