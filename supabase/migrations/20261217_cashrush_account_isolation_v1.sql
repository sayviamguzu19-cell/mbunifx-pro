-- CASHRUSH NITRO Account Isolation V1
-- Additive profile storage for authenticated players.
-- Apply after the existing CASHRUSH base schema in Supabase SQL Editor.
-- This stores gameplay/practice metadata only. It is NOT a financial ledger.

create table if not exists public.cashrush_player_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  best_score bigint not null default 0 check (best_score >= 0),
  total_practice_coins bigint not null default 0 check (total_practice_coins >= 0),
  selected_car text not null default 'RAPTOR'
    check (selected_car in ('RAPTOR', 'FALCON', 'VIPER')),
  demo_wallet numeric(12,2) not null default 5.00
    check (demo_wallet >= 0 and demo_wallet <= 1000000),
  wallet_label text not null default 'SIM USD'
    check (wallet_label = 'SIM USD'),
  updated_at timestamptz not null default now()
);

comment on table public.cashrush_player_profiles is
  'Per-authenticated-user CASHRUSH gameplay profile. demo_wallet is simulated only; never represents money owed, deposited, transferable or withdrawable.';

alter table public.cashrush_player_profiles enable row level security;
alter table public.cashrush_player_profiles force row level security;

drop policy if exists "cashrush_profile_select_own" on public.cashrush_player_profiles;
create policy "cashrush_profile_select_own"
  on public.cashrush_player_profiles for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "cashrush_profile_insert_own" on public.cashrush_player_profiles;
create policy "cashrush_profile_insert_own"
  on public.cashrush_player_profiles for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "cashrush_profile_update_own" on public.cashrush_player_profiles;
create policy "cashrush_profile_update_own"
  on public.cashrush_player_profiles for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

revoke all on table public.cashrush_player_profiles from public, anon;
grant select, insert, update on table public.cashrush_player_profiles to authenticated;

-- No delete permission is granted to browser clients.
-- The primary key guarantees one profile per Auth user.
-- RLS prevents one signed-in user from reading or editing another user's row.
-- The demo wallet remains user-editable practice data by design and MUST NOT
-- be reused for deposits, rewards, payouts, purchases or any real-money claim.
