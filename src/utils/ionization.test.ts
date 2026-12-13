import test from 'node:test';
import assert from 'node:assert/strict';
import { ELEMENTS } from '../data/elements';
import { ELEMENT_IONIZATION } from '../data/ionization';
import {
  computeYNormalized,
  convertIonizationEnergy,
  detectCoreShellJump,
  formatIonizationEnergy,
  getAcrossGroupsSeries,
  getDownGroupSeries,
  getIonOrderLabel,
  getIonTransitionLabel,
} from './ionization';

test('ELEMENT_IONIZATION covers all 118 elements, matches ELEMENTS.ionizationEnergy, and increases monotonically', () => {
  assert.equal(Object.keys(ELEMENT_IONIZATION).length, 118);

  for (const el of ELEMENTS) {
    const profile = ELEMENT_IONIZATION[el.number];
    assert.ok(profile, `Missing ionization profile for ${el.number} ${el.symbol}`);
    assert.ok(
      profile.potentialsEv.length <= el.number,
      `More potentials than electrons for ${el.symbol}`
    );

    if (el.ionizationEnergy !== null) {
      assert.ok(
        profile.potentialsEv.length >= 1,
        `Expected IE1 for ${el.symbol}`
      );
      assert.ok(
        Math.abs(profile.potentialsEv[0] - el.ionizationEnergy) < 0.005,
        `IE1 mismatch for ${el.symbol}: ${profile.potentialsEv[0]} vs ${el.ionizationEnergy}`
      );
    }

    for (let i = 1; i < profile.potentialsEv.length; i++) {
      assert.ok(
        profile.potentialsEv[i] > profile.potentialsEv[i - 1],
        `Non-monotonic IE at index ${i} for ${el.symbol}`
      );
    }
  }
});

test('detectCoreShellJump identifies valence-to-core boundary accurately', () => {
  // Sodium: 1 valence electron -> huge jump at IE2
  const naJump = detectCoreShellJump(ELEMENT_IONIZATION[11].potentialsEv);
  assert.ok(naJump);
  assert.equal(naJump.valenceElectrons, 1);
  assert.equal(naJump.jumpOrder, 2);
  assert.ok(naJump.ratio > 9);

  // Magnesium: 2 valence electrons -> huge jump at IE3
  const mgJump = detectCoreShellJump(ELEMENT_IONIZATION[12].potentialsEv);
  assert.ok(mgJump);
  assert.equal(mgJump.valenceElectrons, 2);
  assert.equal(mgJump.jumpOrder, 3);
  assert.ok(mgJump.ratio > 5);

  // Aluminum: 3 valence electrons -> huge jump at IE4
  const alJump = detectCoreShellJump(ELEMENT_IONIZATION[13].potentialsEv);
  assert.ok(alJump);
  assert.equal(alJump.valenceElectrons, 3);
  assert.equal(alJump.jumpOrder, 4);

  // Hydrogen only has 1 electron -> null
  assert.equal(detectCoreShellJump(ELEMENT_IONIZATION[1].potentialsEv), null);

  // Oxygen (6 valence e-) and Gallium (3 valence e-) only list IE1..IE6: IE2 is a valence subshell step, not a core jump
  const oxygen = ELEMENTS.find((e) => e.symbol === 'O')!;
  const gallium = ELEMENTS.find((e) => e.symbol === 'Ga')!;
  const carbon = ELEMENTS.find((e) => e.symbol === 'C')!;
  assert.equal(detectCoreShellJump(ELEMENT_IONIZATION[8].potentialsEv, oxygen), null);
  assert.equal(detectCoreShellJump(ELEMENT_IONIZATION[31].potentialsEv, gallium), null);

  const cJump = detectCoreShellJump(ELEMENT_IONIZATION[6].potentialsEv, carbon);
  assert.ok(cJump);
  assert.equal(cJump.valenceElectrons, 4);
  assert.equal(cJump.jumpOrder, 5);
});

test('getAcrossGroupsSeries and getDownGroupSeries order elements cleanly across periods and groups', () => {
  const carbon = ELEMENTS.find((e) => e.symbol === 'C')!;
  const p2 = getAcrossGroupsSeries(ELEMENTS, carbon);
  assert.equal(p2.title, 'Period 2 Across Groups');
  assert.deepEqual(
    p2.points.map((p) => p.element.symbol),
    ['Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne']
  );

  const g14 = getDownGroupSeries(ELEMENTS, carbon);
  assert.equal(g14.title, 'Group 14 Down Periods');
  assert.deepEqual(
    g14.points.map((p) => p.element.symbol),
    ['C', 'Si', 'Ge', 'Sn', 'Pb', 'Fl']
  );

  const europium = ELEMENTS.find((e) => e.symbol === 'Eu')!;
  const lanth = getAcrossGroupsSeries(ELEMENTS, europium);
  assert.equal(lanth.points.length, 15);
  assert.equal(lanth.points[0].element.symbol, 'La');
});

test('unit conversion, scaling, and ion notation helpers behave predictably', () => {
  assert.ok(Math.abs(convertIonizationEnergy(10, 'kJ/mol') - 964.853) < 0.01);
  assert.equal(formatIonizationEnergy(13.598, 'eV'), '13.60 eV');
  assert.equal(formatIonizationEnergy(null, 'eV'), '—');

  assert.equal(computeYNormalized(10, 1, 100, 'log'), 0.5);
  assert.equal(computeYNormalized(55, 10, 100, 'linear'), 0.5);

  assert.equal(getIonOrderLabel(0), 'IE₁');
  assert.equal(getIonOrderLabel(2), 'IE₃');
  assert.equal(getIonTransitionLabel('Na', 0), 'Na → Na⁺');
  assert.equal(getIonTransitionLabel('Na', 1), 'Na⁺ → Na²⁺');
});
