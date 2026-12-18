# CASHRUSH NITRO V22 — mobile pause access

## Change
- Added a compact pause/resume control in the top-right corner of the racing canvas.
- Kept the existing mission-panel pause control; both controls call the same pause handler.
- The in-game control updates its visible label, accessible name, and `aria-pressed` state when pausing/resuming.
- Starting a fresh race resets the in-game pause control to the unpaused state.
- Preserved touch steering, swipe steering, nitro, Auto Drive, car selection, and the practice-only wallet.

## Why
On narrow screens the mission panel appears below the game canvas. A pause action located only in that panel requires scrolling away from the race. The new in-canvas control makes pause available without leaving the play area.

## Verification performed
- Re-fetched the committed game file from the feature branch.
- Confirmed the V22 title, pause button markup, click handler, CSS, accessibility state updates, and existing touch-control hooks are present.
- This is a source-level check only. No browser automation, Android device test, full MBUNIFX build, or live Supabase test was run in this change.

## Safety boundary
- The displayed wallet remains SIM USD practice data only.
- The proposed $5.00 deposit is not a checkout or payment feature.
- Deposits, withdrawals, and payouts remain unavailable.
- Do not use practice wallet, coin, or score values for financial eligibility or rewards.
