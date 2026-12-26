-- CASHRUSH NITRO hotfix · 2026-12-10
-- Correct two VIP RPC issues in the V15/V16 schema:
-- 1) SECURITY DEFINER functions use search_path='' so auth.users must be schema-qualified.
-- 2) The old throttle initialized count=1 and immediately incremented it, allowing only four attempts.
-- Apply this migration in Supabase SQL Editor after the base CASHRUSH schema.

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
  if p_user_id is null
     or not exists (select 1 from auth.users where id = p_user_id) then
    return false;
  end if;

  insert into public.vip_redemption_attempts(user_id, window_started_at, attempt_count)
  values (p_user_id, pg_catalog.now(), 0)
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
  if p_user_id is null
     or not exists (select 1 from auth.users where id = p_user_id) then
    raise exception 'Invalid account' using errcode = '22023';
  end if;

  if p_code_hash is null or p_code_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'Invalid or expired access code' using errcode = '22023';
  end if;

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

revoke all on function public.crn_check_vip_attempt(uuid) from public, anon, authenticated;
grant execute on function public.crn_check_vip_attempt(uuid) to service_role;
revoke all on function public.crn_redeem_vip_code(uuid, text) from public, anon, authenticated;
grant execute on function public.crn_redeem_vip_code(uuid, text) to service_role;

comment on function public.crn_check_vip_attempt(uuid) is
  'Service-role-only atomic throttle: five VIP redemption attempts per account per rolling 15-minute window.';
comment on function public.crn_redeem_vip_code(uuid, text) is
  'Service-role-only transactional one-use VIP code redemption. No payment, wallet credit or payout.';
