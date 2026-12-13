import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateMolarMass,
  formatFormulaWithSubscripts,
  gramsToMoles,
  molesToGrams,
} from './molarMass';

test('calculateMolarMass computes accurate molar mass for simple, parenthesized, and hydrate formulas', () => {
  const water = calculateMolarMass('H2O');
  assert.equal(water.ok, true);
  if (water.ok) {
    assert.equal(water.formattedFormula, 'H₂O');
    assert.equal(water.totalAtoms, 3);
    assert.ok(Math.abs(water.molarMass - 18.015) < 0.002);
    assert.equal(water.composition.length, 2);
    assert.equal(water.composition[0].element.symbol, 'H');
    assert.equal(water.composition[0].count, 2);
  }

  const glucose = calculateMolarMass('C₆H₁₂O₆');
  assert.equal(glucose.ok, true);
  if (glucose.ok) {
    assert.equal(glucose.formattedFormula, 'C₆H₁₂O₆');
    assert.equal(glucose.totalAtoms, 24);
    assert.ok(Math.abs(glucose.molarMass - 180.156) < 0.01);
  }

  const calciumHydroxide = calculateMolarMass('Ca(OH)2');
  assert.equal(calciumHydroxide.ok, true);
  if (calciumHydroxide.ok) {
    assert.equal(calciumHydroxide.formattedFormula, 'Ca(OH)₂');
    assert.equal(calciumHydroxide.totalAtoms, 5);
    assert.ok(Math.abs(calciumHydroxide.molarMass - 74.092) < 0.01);
  }

  const ferrocyanide = calculateMolarMass('K4[Fe(CN)6]');
  assert.equal(ferrocyanide.ok, true);
  if (ferrocyanide.ok) {
    const map = Object.fromEntries(
      ferrocyanide.composition.map((r) => [r.element.symbol, r.count])
    );
    assert.deepEqual(map, { K: 4, Fe: 1, C: 6, N: 6 });
  }

  const hydrate = calculateMolarMass('CuSO4·5H2O');
  assert.equal(hydrate.ok, true);
  if (hydrate.ok) {
    assert.equal(hydrate.formattedFormula, 'CuSO₄·5H₂O');
    const map = Object.fromEntries(
      hydrate.composition.map((r) => [r.element.symbol, r.count])
    );
    assert.deepEqual(map, { Cu: 1, S: 1, O: 9, H: 10 });
    const pctSum = hydrate.composition.reduce((sum, r) => sum + r.massPercent, 0);
    assert.ok(Math.abs(pctSum - 100) < 0.001);
  }
});

test('calculateMolarMass handles repeated elements and rejects malformed inputs cleanly', () => {
  const aceticAcid = calculateMolarMass('CH3COOH');
  assert.equal(aceticAcid.ok, true);
  if (aceticAcid.ok) {
    const map = Object.fromEntries(
      aceticAcid.composition.map((r) => [r.element.symbol, r.count])
    );
    assert.deepEqual(map, { C: 2, H: 4, O: 2 });
  }

  const empty = calculateMolarMass('   ');
  assert.equal(empty.ok, false);
  assert.equal(empty.error, null);

  const unknown = calculateMolarMass('Xx2O');
  assert.equal(unknown.ok, false);
  assert.match(unknown.error ?? '', /Unknown element symbol "Xx"/);

  const unclosed = calculateMolarMass('Ca(OH2');
  assert.equal(unclosed.ok, false);
  assert.match(unclosed.error ?? '', /Unbalanced/);

  const mismatched = calculateMolarMass('K4[Fe(CN)6)');
  assert.equal(mismatched.ok, false);
  assert.match(mismatched.error ?? '', /Mismatched/);

  const zeroSub = calculateMolarMass('H0O');
  assert.equal(zeroSub.ok, false);
  assert.match(zeroSub.error ?? '', /at least 1/);
});

test('formatFormulaWithSubscripts and mole-mass converters behave predictably', () => {
  assert.equal(formatFormulaWithSubscripts('CuSO4.5H2O'), 'CuSO₄·5H₂O');
  assert.equal(formatFormulaWithSubscripts('(NH4)2SO4'), '(NH₄)₂SO₄');

  const moles = gramsToMoles(18.015, 18.015);
  assert.equal(moles, 1);
  assert.equal(molesToGrams(2, 18.015), 36.03);
  assert.equal(gramsToMoles(-5, 18.015), null);
  assert.equal(molesToGrams(1, 0), null);
});

test('calculateMolarMass supports all 118 elements including parenthesized mass numbers', async () => {
  const { ELEMENTS } = await import('../data/elements');
  assert.equal(ELEMENTS.length, 118);

  for (const el of ELEMENTS) {
    const res = calculateMolarMass(el.symbol);
    assert.equal(res.ok, true, `Failed for ${el.symbol}`);
    if (res.ok) {
      assert.ok(
        Number.isFinite(res.molarMass) && res.molarMass > 0,
        `Invalid molar mass for ${el.symbol}: ${res.molarMass}`
      );
    }
  }

  const tcO4 = calculateMolarMass('TcO4');
  assert.equal(tcO4.ok, true);
  if (tcO4.ok) {
    assert.ok(Math.abs(tcO4.molarMass - (98 + 4 * 15.999)) < 0.01);
  }
});

