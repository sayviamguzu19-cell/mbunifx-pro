-- CASHRUSH NITRO V15 · Supabase schema
-- Run in the SQL Editor of the Supabase project you own.
-- This stores practice progress and read-only VIP status only.
-- It does NOT create a real-money wallet, accept deposits, or enable payouts.

create table if not exists public.player_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  best_score integer not null default 0 check (best_score >= 0),
  total_practice_coins bigint not null default 0 check (total_practice_coins >= 0),
  demo_wallet numeric(14,2) not null default 5.00 check (demo_wallet >= 0),
  selected_car text not null default 'RAPTOR'
    check (selected_car in ('RAPTOR','FALCON','VIPER')),
  updated_at timestamptz not null default now()
);

alter table public.player_progress alter column demo_wallet set default 5.00;
update public.player_progress
set demo_wallet = 5.00
where demo_wallet = 5000.00 and best_score = 0 and total_practice_coins = 0;

create table if not exists public.vip_entitlements (
  user_id uuid primary key references auth.users(id) on delete cascade,
  status text not null default 'inactive'
    check (status in ('inactive','active','revoked')),
  activated_at timestamptz,
  expires_at timestamptz,
  updated_at timestamptz not null default now()
);
create table if not exists public.vip_activation_codes (
  id uuid primary key default gen_random_uuid(),
  code_hash text not null unique,
  assigned_user_id uuid references auth.users(id) on delete set null,
  redeemed_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.player_progress enable row level security;
alter table public.vip_entitlements enable row level security;
alter table public.vip_activation_codes enable row level security;
drop policy if exists "players read own progress" on public.player_progress;
create policy "players read own progress" on public.player_progress for select to authenticated using (auth.uid() = user_id);
drop policy if exists "players insert own progress" on public.player_progress;
create policy "players insert own progress" on public.player_progress for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "players update own progress" on public.player_progress;
create policy "players update own progress" on public.player_progress for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "players read own vip status" on public.vip_entitlements;
create policy "players read own vip status" on public.vip_entitlements for select to authenticated using (auth.uid() = user_id);

revoke all on public.player_progress from anon, authenticated;
grant select, insert, update on public.player_progress to authenticated;
revoke all on public.vip_entitlements from anon, authenticated;
grant select on public.vip_entitlements to authenticated;
revoke all on public.vip_activation_codes from anon, authenticated;
grant usage on schema public to authenticated;

create or replace function public.crn_create_player_rows()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.player_progress (user_id) values (new.id) on conflict (user_id) do nothing;
  insert into public.vip_entitlements (user_id, status) values (new.id, 'inactive') on conflict (user_id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created_crn on auth.users;
create trigger on_auth_user_created_crn after insert on auth.users for each row execute procedure public.crn_create_player_rows();
insert into public.player_progress (user_id) select id from auth.users on conflict (user_id) do nothing;
insert into public.vip_entitlements (user_id, status) select id, 'inactive' from auth.users on conflict (user_id) do nothing;

create or replace function public.crn_touch_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end;
$$;
drop trigger if exists crn_player_progress_updated_at on public.player_progress;
create trigger crn_player_progress_updated_at before update on public.player_progress for each row execute procedure public.crn_touch_updated_at();
drop trigger if exists crn_vip_entitlements_updated_at on public.vip_entitlements;
create trigger crn_vip_entitlements_updated_at before update on public.vip_entitlements for each row execute procedure public.crn_touch_updated_at();

revoke all on function public.crn_create_player_rows() from public, anon, authenticated;
revoke all on function public.crn_touch_updated_at() from public, anon, authenticated;
comment on table public.player_progress is 'CASHRUSH NITRO practice progress only; demo_wallet is simulated USD, not real money.';
comment on column public.player_progress.demo_wallet is 'SIM USD practice balance only. Never use as a cash ledger.';
comment on table public.vip_activation_codes is 'Hashed one-use VIP codes. Server/Edge Function only; no client access.';


-- V15: one-time VIP access-code redemption.
-- This is an access entitlement only. It is not a payment, deposit, cash wallet or payout.
-- The Edge Function hashes codes with Web Crypto; no database extension is needed for redemption.
-- Keep this idempotent for projects that already ran the V11/V14 schema.
alter table public.vip_entitlements add column if not exists expires_at timestamptz;
alter table public.vip_activation_codes add column if not exists expires_at timestamptz;

drop function if exists public.crn_redeem_vip_code(text);

create or replace function public.crn_redeem_vip_code(p_user_id uuid, p_code_hash text)
returns table(status text, expires_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_code_id uuid;
  v_access_expires_at timestamptz := pg_catalog.now() + interval '14 days';
begin
  -- This privileged RPC is callable only by the Edge Function's service_role client.
  if p_user_id is null or not exists (select 1 from auth.users where id = p_user_id) then
    raise exception 'Invalid account' using errcode = '22023';
  end if;

  if p_code_hash is null or p_code_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'Invalid or expired access code' using errcode = '22023';
  end if;

  -- Conditional UPDATE makes redemption single-use even when requests race.
  update public.vip_activation_codes c
     set assigned_user_id = p_user_id,
         redeemed_at = pg_catalog.now()
   where c.code_hash = p_code_hash
     and c.redeemed_at is null
     and (c.assigned_user_id is null or c.assigned_user_id = p_user_id)
     and (c.expires_at is null or c.expires_at > pg_catalog.now())
  returning c.id into v_code_id;

  if v_code_id is null then
    raise exception 'Invalid or expired access code' using errcode = 'P0001';
  end if;

  insert into public.vip_entitlements (user_id, status, activated_at, expires_at)
  values (p_user_id, 'active', pg_catalog.now(), v_access_expires_at)
  on conflict (user_id) do update
    set status = 'active',
        activated_at = excluded.activated_at,
        expires_at = excluded.expires_at;

  return query select 'active'::text, v_access_expires_at;
end;
$$;

-- The browser cannot call this privileged function. Only the Edge Function uses service_role.
revoke all on function public.crn_redeem_vip_code(uuid, text) from public, anon, authenticated;
grant execute on function public.crn_redeem_vip_code(uuid, text) to service_role;

comment on function public.crn_redeem_vip_code(uuid, text) is 'Service-role-only transactional redemption of a SHA-256 VIP code for 14 days. No payment or money movement.';


-- V16: server-side VIP redemption throttling.
-- Five attempts per signed-in account per rolling 15-minute window.
create table if not exists public.vip_redemption_attempts (
  user_id uuid primary key references auth.users(id) on delete cascade,
  window_started_at timestamptz not null default pg_catalog.now(),
  attempt_count integer not null default 0 check (attempt_count >= 0)
);
alter table public.vip_redemption_attempts enable row level security;
revoke all on public.vip_redemption_attempts from public, anon, authenticated;

create or replace function public.crn_check_vip_attempt(p_user_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_started timestamptz;
  v_count integer;
begin
  if p_user_id is null or not exists (select 1 from auth.users where id = p_user_id) then
    return false;
  end if;

  insert into public.vip_redemption_attempts(user_id, window_started_at, attempt_count)
  values (p_user_id, pg_catalog.now(), 1)
  on conflict (user_id) do nothing;

  select window_started_at, attempt_count
    into v_started, v_count
    from public.vip_redemption_attempts
   where user_id = p_user_id
   for update;

  if v_started <= pg_catalog.now() - interval '15 minutes' then
    update public.vip_redemption_attempts
       set window_started_at = pg_catalog.now(), attempt_count = 1
     where user_id = p_user_id;
    return true;
  end if;

  if v_count >= 5 then
    return false;
  end if;

  update public.vip_redemption_attempts
     set attempt_count = attempt_count + 1
   where user_id = p_user_id;
  return true;
end;
$$;

revoke all on function public.crn_check_vip_attempt(uuid) from public, anon, authenticated;
grant execute on function public.crn_check_vip_attempt(uuid) to service_role;
comment on table public.vip_redemption_attempts is 'Server-only per-account rate limit for VIP code redemption attempts.';
