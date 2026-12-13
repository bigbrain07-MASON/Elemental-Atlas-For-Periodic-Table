import test from 'node:test';
import assert from 'node:assert/strict';
import { ELEMENTS } from '../data/elements';
import { ELEMENT_ELECTRONEGATIVITY } from '../data/electronegativity';
import {
  analyzeBondPolarity,
  computeMullikenElectronegativity,
  computeScaleSpread,
  formatElectronegativityStatusLabel,
  getGroupElectronegativitySeries,
  getPeriodElectronegativitySeries,
} from './electronegativity';

test('ELEMENT_ELECTRONEGATIVITY covers all 118 elements and matches ELEMENTS Pauling values', () => {
  assert.equal(ELEMENTS.length, 118);

  for (const el of ELEMENTS) {
    const profile = ELEMENT_ELECTRONEGATIVITY[el.number];
    assert.ok(profile, `Missing electronegativity profile for ${el.symbol}`);
    assert.equal(profile.atomicNumber, el.number);
    assert.equal(profile.pauling, el.electronegativity);

    if (profile.status === 'empirical') {
      assert.ok(
        profile.mullikenEv !== null && profile.mullikenPaulingEq !== null,
        `Expected Mulliken scale for ${el.symbol}`
      );
      assert.ok(profile.mullikenEv > 1 && profile.mullikenEv < 12);
      assert.ok(profile.mullikenPaulingEq > 0.7 && profile.mullikenPaulingEq < 4.5);
    }
  }
});

test('flagship Pauling, Mulliken, and Allred-Rochow benchmarks follow periodic physics', () => {
  const fluorine = ELEMENT_ELECTRONEGATIVITY[9];
  assert.equal(fluorine.pauling, 3.98);
  assert.equal(fluorine.allredRochow, 4.10);
  assert.equal(fluorine.mullikenEv, 10.41);
  assert.ok((fluorine.mullikenPaulingEq ?? 0) > 3.9);

  const gold = ELEMENT_ELECTRONEGATIVITY[79];
  assert.equal(gold.pauling, 2.54);
  assert.equal(gold.allredRochow, 1.42);
  // Gold exhibits a genuine relativistic divergence between Pauling/Mulliken and Slater-shielded AR
  const spread = computeScaleSpread(gold);
  assert.ok(spread && spread.spread > 1.0);

  const helium = ELEMENT_ELECTRONEGATIVITY[2];
  assert.equal(helium.status, 'noble-inert');
  assert.equal(helium.pauling, null);
  assert.equal(helium.allredRochow, null);
});

test('computeMullikenElectronegativity and analyzeBondPolarity compute accurate chemistry metrics', () => {
  const f = computeMullikenElectronegativity(17.423, 3.401);
  assert.equal(f.mullikenEv, 10.41);
  assert.equal(f.paulingEq, 4.06);

  const cEl = ELEMENTS.find((e) => e.number === 6)!;
  const hEl = ELEMENTS.find((e) => e.number === 1)!;
  const oEl = ELEMENTS.find((e) => e.number === 8)!;
  const naEl = ELEMENTS.find((e) => e.number === 11)!;
  const clEl = ELEMENTS.find((e) => e.number === 17)!;

  const chBond = analyzeBondPolarity(cEl, 2.55, hEl, 2.20);
  assert.equal(chBond.deltaChi, 0.35);
  assert.equal(chBond.character, 'Nonpolar Covalent');

  const ohBond = analyzeBondPolarity(oEl, 3.44, hEl, 2.20);
  assert.equal(ohBond.deltaChi, 1.24);
  assert.equal(ohBond.character, 'Polar Covalent');
  assert.equal(ohBond.higherElement.symbol, 'O');

  const naclBond = analyzeBondPolarity(naEl, 0.93, clEl, 3.16);
  assert.equal(naclBond.deltaChi, 2.23);
  assert.equal(naclBond.character, 'Ionic');
  assert.ok(naclBond.percentIonic > 70);
});

test('period/group series builders and status labels order elements cleanly', () => {
  const carbon = ELEMENTS.find((e) => e.number === 6)!;
  const p2 = getPeriodElectronegativitySeries(ELEMENTS, carbon);
  assert.equal(p2.title, 'Period 2 Across Groups');
  assert.deepEqual(
    p2.points.map((p) => p.element.symbol),
    ['Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne']
  );

  const g14 = getGroupElectronegativitySeries(ELEMENTS, carbon);
  assert.equal(g14.title, 'Group 14 Down Periods');
  assert.deepEqual(
    g14.points.map((p) => p.element.symbol),
    ['C', 'Si', 'Ge', 'Sn', 'Pb', 'Fl']
  );

  assert.equal(formatElectronegativityStatusLabel('empirical'), 'Calibrated scales');
  assert.equal(formatElectronegativityStatusLabel('noble-inert'), 'Closed-shell octet');
  assert.equal(formatElectronegativityStatusLabel('unmeasured'), 'Unmeasured transactinide');
});
