import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const app = read('./app.js');
const api = read('./edge-functions/api/index.js');
const migration = read('./supabase/migrations/20261216144530_academy_programme_price_and_activation_edit_v86.sql');
const pkg = JSON.parse(read('./package.json'));

assert.ok(app.includes('Activation period (days)'));
assert.ok(app.includes('Set 0 when making the programme free.'));
assert.ok(api.includes('p_price_kobo:Math.round(priceNgn*100), p_subscription_days:subscriptionDays,'));
assert.ok(!api.includes('p_subscription_days:priceNgn>0?subscriptionDays:0,'));
assert.ok(migration.includes('IF v_effective_price_kobo = 0 THEN'));
assert.ok(migration.includes("SET plan_id=NULL, updated_at=now()"));
assert.ok(migration.includes('v_terms_changed'));
assert.ok(migration.includes("v_plan_code := v_plan_code || '-V'"));
assert.ok(migration.includes("SET status='archived', updated_at=now()"));
assert.ok(migration.includes('gb_plan_entitlements(plan_id,resource_type,resource_id)'));
assert.ok(!migration.includes('DELETE FROM public.gb_subscriptions'));
assert.ok(!migration.includes('DELETE FROM public.gb_payments'));
assert.equal(pkg.version, '65.9.19');

console.log('Academy programme pricing and activation-period regression checks passed.');
