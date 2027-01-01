# CASHRUSH NITRO V18 — QA checklist

## Changes in V18
- Releasing left, right, and nitro inputs when a race is paused or ends prevents a held pointer/key from remaining active behind the overlay.
- P, Escape, and Enter ignore auto-repeat keydown events, preventing a long key hold from rapidly toggling pause/resume.

## Manual browser checks
Run these on the HTTPS preview before merging:
1. Start a race; hold LEFT and NITRO, then press P. The overlay should appear and the car/nitro should stop responding.
2. Hold P for one second. The game should remain paused (no repeated toggling).
3. Press Enter once. The race should resume and the pause label should return to PAUSE.
4. Crash into traffic while holding a control. The race-over overlay should appear and no held control should keep affecting the game.
5. On Android, tap and hold each steering/nitro control, release outside the button, and confirm the input clears. Repeat after switching browser tabs.
6. Collect a practice coin and confirm only the clearly labelled SIM USD balance changes. Reload and verify the device-local practice state remains labelled DEMO ONLY.
7. Test a fresh account and a second account. Confirm each sees only its own cloud progress.

## Release blockers (not verified by this code change)
- Run the Supabase SQL schema in the intended project and deploy the VIP Edge Function; test authentication, one-time redemption, expiry and rate limits.
- Configure the exact HTTPS production/preview origins in the function secret `CASHRUSH_ALLOWED_ORIGINS`.
- Verify email confirmation and Auth redirect URLs on the real domain.
- Run `npm run type-check`, `npm test -- --runInBand`, and `npm run build` in CI or a development environment.
- Review public repository history for exposed credentials. Rotate any credential that was ever committed; deleting a file does not revoke a key.

## Money boundary
The in-game wallet is a simulated practice balance only. No deposit, withdrawal, cash redemption, prize promise, or payout is implemented. Do not enable real-money flows until a licensed/verified provider, server-side ledger, funded rewards model, fraud controls, and legal/compliance review are complete.
