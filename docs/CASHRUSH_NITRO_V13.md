# CASHRUSH NITRO V13

## Changes in this pass
- Fixed a malformed opening tag around the hidden game section. The arcade iframe now renders correctly when the player taps **ENTER PRACTICE GAME**.
- Added a same-origin restore acknowledgement between the account page and the game frame.
- Paused cloud progress writes while a signed-in account is loading its own saved progress. This prevents progress left in the browser by one account from being written to a different account during a quick logout/login switch.
- Manual **SYNC PROGRESS NOW** now reloads the current account's saved progress before resuming writes.
- VIP status reads are tied to the account ID that started the request, so a delayed response from a previous account cannot overwrite the current account's VIP label.
- The race-over message now displays the actual simulated wallet balance, rather than incorrectly labelling only the current race's coin count as the practice total.
- Corrected the SIM USD wallet notice typo and added an iframe load status note.

## Safety
- The wallet remains simulated practice data only. It is not a cash balance, deposit, earnings, or withdrawable amount.
- The proposed USD 5.00 starting deposit remains display-only and disabled.
- Email/password authentication continues to use Supabase Auth directly. Passwords are not written to localStorage, the game frame, or the progress table.
- The browser uses only the Supabase public publishable client key. No service-role or database secret belongs in this static page.
- Client-side progress is intentionally not a trusted financial ledger. No payment, payout, or real-money reward API has been added.

## Verification performed
- Confirmed the malformed game section tag is fixed.
- Confirmed both sides of the restore acknowledgement are present.
- Confirmed cloud writes are gated while account hydration is in progress.
- Confirmed the race-over copy reports the SIM USD balance accurately.
- Confirmed the static account page has no password-to-localStorage write.
- These are source-level checks only. A hosted Android browser test, live Supabase Auth test, and full MBUNIFX production build have not been run in this pass.

## Next development step
Deploy a branch preview on HTTPS, confirm the intended Supabase project and Auth Site URL/Redirect URLs, run `supabase/cashrush_nitro_schema.sql`, then test signup, email confirmation, logout/login persistence, account switching, and progress isolation with two test accounts. Keep all real-money flows disabled until a verified payment provider, server-side ledger/webhooks, fraud controls, funded rewards model, and Kenyan legal/compliance review are complete.
