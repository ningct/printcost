import test from 'node:test';
import assert from 'node:assert/strict';
import { estimate } from '../docs/engine.js';

const single = { grams: 100, kgPrice: 100, minutes: 120 };
const calc = (options = {}) => estimate({ parts: [single], ...options });
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, a + ' versus ' + b);

test('weight in grams, time in minutes and power in watts', () => {
  const r = calc({ watts: 200, kwhPrice: 1.5, wearPerHour: 2 });
  near(r.breakdown.energy, 0.6);
  near(r.breakdown.wear, 4);
  near(r.cost, 14.6);
});
test('the published example is reproducible', () => {
  const r = calc({ parts: [{ grams: 120, kgPrice: 90, minutes: 210 }],
    watts: 160, kwhPrice: 0.95, wearPerHour: 0.8, waste: 8,
    labor: 5, packing: 2, fee: 10, target: 30 });
  near(r.cost, 22.26256);
  assert.equal(r.price, 37.11);
  near(r.profit, 11.13644);
});
test('waste applies only to print costs, extras once per kit', () => {
  const r = calc({ parts: [{ ...single, copies: 2 }, { ...single, kgPrice: 50 }],
    waste: 10, labor: 3, packing: 1, other: 2, kits: 4 });
  near(r.breakdown.reserve, 2.5);
  near(r.cost, 33.5);
  near(r.totals.cost, 134);
  near(r.totals.grams, 1200);
  near(r.totals.hours, 24);
});
test('markup and margin have different denominators', () => {
  assert.equal(calc({ target: 20, mode: 'markup' }).price, 12);
  assert.equal(calc({ target: 20 }).price, 12.5);
});
test('apply fee to discounted sale, round list price up', () => {
  const r = calc({ fee: 10, discount: 20, target: 30 });
  assert.equal(r.price, 20.84);
  near(r.sale, 16.672);
  near(r.fees, 1.6672);
  assert.ok(r.profit / r.sale >= 0.3);
});
test('no spurious extra cent for an exact price', () => {
  assert.equal(calc({ other: 0.01, target: 10, fee: 20 }).price, 14.30);
});
test('two kits multiply the rounded list price', () => {
  const r = calc({ target: 25, kits: 2 });
  assert.equal(r.totals.price, 26.68);
  near(r.totals.profit, 6.68);
});
test('target is met across fee, discount and mode combinations', () => {
  for (const mode of ['markup', 'margin']) {
    for (const fee of [0, 4.5, 18]) for (const discount of [0, 10, 35]) {
      for (const target of [0, 12.5, 30, 75]) {
        const r = calc({ mode, fee, discount, target });
        const base = mode === 'markup' ? r.cost : r.sale;
        assert.ok(r.profit + 1e-8 >= base * target / 100);
      }
    }
  }
});
for (const [name, input] of Object.entries({
  'impossible margin': { target: 80, fee: 20 },
  'free sale': { discount: 100 }, 'unknown mode': { mode: 'invalid' },
  'empty kit': { parts: [] }, 'missing time': { parts: [{ grams: 1, kgPrice: 10 }] },
  'negative usage': { parts: [{ ...single, grams: -1 }] },
  'fractional copy': { parts: [{ ...single, copies: 0.5 }] },
  'zero cost': { parts: [{ ...single, grams: 0 }] },
  'zero quantity': { kits: 0 }, 'negative reserve': { waste: -1 },
  'infinite rate': { kwhPrice: Infinity }, 'invalid number': { labor: NaN },
  'unsafe total': { parts: [{ grams: 1e6, kgPrice: 1e6, minutes: 60, copies: 10000 }], kits: 10000 }
})) test('rejects ' + name, () => assert.throws(() => calc(input), RangeError));
