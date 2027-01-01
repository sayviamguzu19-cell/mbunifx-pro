import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const account = readFileSync(new URL('../public/cashrush/index.html', import.meta.url), 'utf8');
const game = readFileSync(new URL('../public/cashrush/game/index.html', import.meta.url), 'utf8');
const migration = readFileSync(new URL('../supabase/migrations/20261217_cashrush_account_isolation_v1.sql', import.meta.url), 'utf8');

test('parent accepts game messages only from its own iframe and same origin', () => {
  assert.match(account, /event\.source!==frame\.contentWindow\|\|event\.origin!==location\.origin/);
});

test('game accepts commands only from its parent and same origin', () => {
  assert.match(game, /e\.source!==window\.parent\|\|e\.origin!==location\.origin/);
});

test('cloud progress payload excludes simulated wallet and money fields', () => {
  const payload = game.match(/function currentProgress\(\)\s*\{([^}]+)\}/)?.[1] || '';
  assert.match(payload, /best_score/);
  assert.match(payload, /total_practice_coins/);
  assert.match(payload, /selected_car/);
  assert.doesNotMatch(payload, /wallet|balance|usd|deposit|payment/i);
});

test('restored cloud profile is strictly validated and never restores wallet', () => {
  assert.match(game, /function validCloudPracticeProfile\(p\)/);
  assert.match(game, /!running/);
  assert.match(game, /SIM wallet remains device-local and is never restored from cloud/);
});

test('database profile is user-owned and protected by RLS', () => {
  assert.match(migration, /enable row level security/i);
  assert.match(migration, /force row level security/i);
  assert.match(migration, /auth\.uid\(\)\) = user_id/);
  assert.match(migration, /revoke all on table public\.cashrush_player_profiles from public, anon/i);
});

test('account passwords are sent to Supabase Auth, not stored in browser storage', () => {
  assert.match(account, /signUp\(\{email,password/);
  assert.match(account, /signInWithPassword\(\{email,password\}/);
  assert.doesNotMatch(account, /localStorage\.(?:setItem|getItem)\(['"][^'"]*password/i);
  assert.doesNotMatch(account, /safeStore\(['"][^'"]*password/i);
});

test('real-money checkout remains disabled in the account interface', () => {
  assert.match(account, /id="depositBtn"[^>]*disabled/);
  assert.match(account, /NOT AVAILABLE/);
  assert.match(account, /not cash, a deposit, earnings or withdrawable funds/i);
  assert.ok(account.includes('SIM wallet resets to its $5.00 practice starting value'));
});
