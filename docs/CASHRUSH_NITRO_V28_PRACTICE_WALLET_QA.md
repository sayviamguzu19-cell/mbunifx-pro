# CASHRUSH NITRO V28 — Practice Wallet UI QA

## Changes
- Road pickups display **SIM +1** instead of an unlabeled dollar amount.
- Pickup event text explicitly says **+1 SIM USD** and calls score practice score.
- Wallet helper text now says the balance is stored on this device only.
- The sidebar explicitly states that Supabase account sync is **NOT CONNECTED** in this prototype.
- Page title and footer identify this source as V28.

## Safety boundary
- The starting 5.00 balance is a local simulated practice value.
- Road pickups only increment that simulated value.
- The value has no cash value and cannot be deposited, transferred, or withdrawn.
- No payment provider, real-money ledger, or payout flow is implemented.

## Manual test checklist
1. Open the game over HTTPS and confirm the wallet reads `5.00 SIM USD`.
2. Confirm every road coin shows `SIM +1`, not a plain dollar sign.
3. Collect one coin and confirm the practice wallet increases by 1.00 SIM USD.
4. Reload the same browser and confirm the local demo balance persists.
5. Open a private window or another browser and confirm it starts with its own local demo value.
6. Confirm the UI says Supabase account sync is not connected.
7. Confirm there are no deposit or withdrawal controls.

## Not yet verified
- Android browser runtime and touch testing.
- Supabase Auth and account-isolated cloud save.
- Full MBUNIFX production build and deployment.
