import test from 'node:test';
import assert from 'node:assert/strict';
import { calculate, readParams, fields } from '../src/assets/js/potential.mjs';

test('projection de référence', () => {
  assert.deepEqual(calculate(readParams('')), {
    hours: 460, time: 32200, savings: 3600, costs: 0, gross: 35800,
    net: 35800, first: 30800, months: 5000 / 35800 * 12, three: 102400,
  });
});

test('bornes, zéro et déficit', () => {
  const limit = index => Object.fromEntries(Object.entries(fields).map(([k,v]) => [k,v[index]]));
  const zero = calculate(limit(0));
  assert.equal(zero.net, 0);
  assert.equal(zero.months, null);
  assert.equal(calculate(limit(1)).net, 7836000);
  const loss = calculate({...limit(0), frais: 50, investissement: 500});
  assert.equal(loss.months, null);
  assert.equal(loss.three, -2300);
});

test('les coûts restent fixes dans les trois scénarios', () => {
  const params = readParams('frais=100');
  for (const rate of [.5, .75, 1]) {
    const result = calculate(params, rate);
    assert.equal(result.net, 35800 * rate - 1200);
    assert.equal(result.first, result.net - 5000);
  }
});

test('fragment invalide, bornage et pas', () => {
  assert.deepEqual(readParams('equipe=-3&heures=2,6&taux=NaN&charges=99999&investissement=&frais=Infinity&semaines=80&foo=1'),
    { equipe: 1, heures: 2.5, taux: 70, charges: 5000, investissement: 5000, frais: 0, semaines: 52 });
});
