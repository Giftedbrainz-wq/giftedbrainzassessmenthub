import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const app = read('./app.js');
const api = read('./edge-functions/api/index.js');
// This is the migration currently present in the repository and applied in the
// connected database. Do not point the regression test at the superseded v86
// filename, which is not part of this repository's migration history.
const migration = read('./supabase/migrations/20261216144006_preserve_historical_academy_plan_on_any_programme_edit.sql');
const pkg = JSON.parse(read('./package.json'));

assert.ok(app.includes('Activation period (days)'));
assert.ok(app.includes('Set 0 when making the programme free.'));
assert.ok(api.includes('p_price_kobo:Math.round(priceNgn*100), p_subscription_days:subscriptionDays,'));
assert.ok(!api.includes('p_subscription_days:priceNgn>0?subscriptionDays:0,'));

// A programme with historical subscriptions/payments retains the database
// authoritative price and duration during any future content or settings edit.
assert.ok(migration.includes('v_has_records boolean := false'));
assert.ok(migration.includes('historical student access'));
assert.ok(migration.includes('v_effective_price_kobo := coalesce(v_plan.amount_kobo, 0)'));
assert.ok(migration.includes('v_effective_subscription_days := coalesce(v_plan.duration_days, 0)'));
assert.ok(migration.includes('Keep amount_kobo and duration_days unchanged; update only safe plan metadata.'));
assert.ok(migration.includes('gb_plan_entitlements(plan_id,resource_type,resource_id)'));
assert.ok(migration.includes("UPDATE public.gb_plans SET status='archived',updated_at=now()"));
assert.ok(migration.includes('SET plan_id=NULL,updated_at=now()'));
assert.ok(!migration.includes('DELETE FROM public.gb_subscriptions'));
assert.ok(!migration.includes('DELETE FROM public.gb_payments'));
assert.equal(pkg.version, '65.9.19');

console.log('Academy programme pricing and historical-plan preservation checks passed.');
