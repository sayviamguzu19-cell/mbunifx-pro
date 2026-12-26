# CASHRUSH NITRO V19 — QA notes

## Change
- Auto Drive is explicitly switched off when a race ends.
- Starting or restarting a race clears held steering/nitro inputs and resets Auto Drive to OFF. This avoids an unexpected hands-free race after a crash or restart.
- Updated the in-game document title to V19.

## Manual checks still required
1. Start a race, turn Auto Drive ON, crash, and confirm the overlay appears and Auto Drive reads OFF.
2. Restart and confirm the car waits for manual steering unless Auto Drive is deliberately enabled again.
3. Repeat on Android touch controls, including switching tabs while a control is held.
4. Confirm collected coins affect only the clearly labelled SIM USD practice wallet.
5. Test signup, email confirmation, login, logout, and cloud progress isolation using two separate test accounts on the HTTPS preview.

## Not verified by this source edit
- No Android device/browser test was run.
- Supabase schema and Edge Function deployment are not confirmed.
- No full MBUNIFX build or production deployment was run.

## Money boundary
The starting $5.00 is simulated practice credit only. No real deposit, withdrawal, cash redemption, or payout is enabled.
