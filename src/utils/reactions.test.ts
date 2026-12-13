import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateMolarMass } from './molarMass';
import {
  balanceChemicalEquation,
  COMBINATION_REACTANTS_A,
  COMBINATION_REACTANTS_B,
  computeStoichiometryOutcome,
  predictPairwiseReaction,
  PRESET_REACTIONS,
} from './reactions';

test('balanceChemicalEquation solves simple, combustion, and multi-element equations exactly', () => {
  const propane = balanceChemicalEquation('C3H8 + O2 -> CO2 + H2O');
  assert.equal(propane.ok, true);
  if (propane.ok) {
    assert.deepEqual(
      propane.reactants.map((r) => [r.formula, r.coefficient]),
      [
        ['C3H8', 1],
        ['O2', 5],
      ]
    );
    assert.deepEqual(
      propane.products.map((p) => [p.formula, p.coefficient]),
      [
        ['CO2', 3],
        ['H2O', 4],
      ]
    );
  }

  const thermite = balanceChemicalEquation('Fe2O3 + Al = Fe + Al2O3');
  assert.equal(thermite.ok, true);
  if (thermite.ok) {
    assert.deepEqual(
      thermite.reactants.map((r) => r.coefficient),
      [1, 2]
    );
    assert.deepEqual(
      thermite.products.map((p) => p.coefficient),
      [2, 1]
    );
  }

  const invalid = balanceChemicalEquation('H2 + O2 -> NaCl');
  assert.equal(invalid.ok, false);

  const withStateTags = balanceChemicalEquation(
    'Fe(s) + HCl(aq) -> FeCl2(aq) + H2(g)'
  );
  assert.equal(withStateTags.ok, true);
  if (withStateTags.ok) {
    assert.deepEqual(
      withStateTags.reactants.map((r) => [r.formula, r.coefficient, r.state]),
      [
        ['Fe', 1, 's'],
        ['HCl', 2, 'aq'],
      ]
    );
    assert.deepEqual(
      withStateTags.products.map((p) => [p.formula, p.coefficient, p.state]),
      [
        ['FeCl2', 1, 'aq'],
        ['H2', 1, 'g'],
      ]
    );
  }

  const steamCombustion = balanceChemicalEquation(
    '2 H2(g) + O2(g) -> 2 H2O(g)'
  );
  assert.equal(steamCombustion.ok, true);
  if (steamCombustion.ok) {
    assert.equal(steamCombustion.products[0].state, 'g');
  }

  const dup = balanceChemicalEquation('H2 + H2 -> H2O');
  assert.equal(dup.ok, false);
  if (!dup.ok) {
    assert.match(dup.error, /Duplicate formula/);
  }
});

test('computeStoichiometryOutcome identifies limiting reagent, excess leftover, and product yield', () => {
  const waterRxn = PRESET_REACTIONS[0]; // 2 H2 + O2 -> 2 H2O
  // 3.0 mol H2 vs 1.0 mol O2 -> O2 is limiting (extent = 1.0), 1.0 mol H2 remains, 2.0 mol H2O formed
  const outcome = computeStoichiometryOutcome(waterRxn, [3.0, 1.0], 298.15, 100);
  assert.equal(outcome.extentMoles, 1.0);
  assert.deepEqual(outcome.limitingIndices, [1]);
  assert.equal(outcome.isStoichiometricMatch, false);
  assert.equal(outcome.reactantResults[0].consumedMoles, 2.0);
  assert.equal(outcome.reactantResults[0].remainingMoles, 1.0);
  assert.equal(outcome.reactantResults[1].remainingMoles, 0);
  assert.equal(outcome.productResults[0].producedMoles, 2.0);
  assert.ok(Math.abs(outcome.productResults[0].producedGrams - 36.03) < 0.05);
  assert.equal(outcome.thermalStatus, 'Exothermic');

  // Exact stoichiometric ratio: 2.0 mol H2 + 1.0 mol O2
  const exact = computeStoichiometryOutcome(waterRxn, [2.0, 1.0], 298.15, 50);
  assert.equal(exact.isStoichiometricMatch, true);
  assert.equal(exact.productResults[0].producedMoles, 1.0); // 50% yield

  // Temperature activation gating (Haber-Bosch requires >= 673 K)
  const haber = PRESET_REACTIONS[2];
  const coldHaber = computeStoichiometryOutcome(haber, [1, 3], 298.15, 100);
  assert.equal(coldHaber.tempReady, false);
  assert.equal(coldHaber.extentMoles, 0);
  const hotHaber = computeStoichiometryOutcome(haber, [1, 3], 700, 100);
  assert.equal(hotHaber.tempReady, true);
  assert.equal(hotHaber.extentMoles, 1);
});

test('predictPairwiseReaction predicts reactive synthesis and inert noble combinations accurately', () => {
  const nacl = predictPairwiseReaction('Na', 'Cl2');
  assert.equal(nacl.outcomeKind, 'vigorous-exothermic');
  assert.equal(nacl.products[0].formula, 'NaCl');
  assert.deepEqual(
    nacl.reactants.map((r) => r.coefficient),
    [2, 1]
  );

  const heO2 = predictPairwiseReaction('He', 'O2');
  assert.equal(heO2.outcomeKind, 'no-reaction');
  assert.equal(heO2.products.length, 0);

  const auO2 = predictPairwiseReaction('Au', 'O2');
  assert.equal(auO2.outcomeKind, 'no-reaction');

  const mgHcl = predictPairwiseReaction('Mg', 'HCl');
  assert.equal(mgHcl.category, 'Single Displacement');
  assert.equal(mgHcl.products[0].formula, 'MgCl2');
  assert.equal(mgHcl.products[0].state, 'aq');
  assert.equal(mgHcl.products[1].formula, 'H2');

  const feS = predictPairwiseReaction('Fe', 'S');
  assert.equal(feS.products[0].formula, 'FeS');
  assert.equal(feS.deltaHKJ, -100.0);

  const feHcl = predictPairwiseReaction('Fe', 'HCl');
  assert.equal(feHcl.products[0].formula, 'FeCl2');
  assert.equal(feHcl.products[0].state, 'aq');
  assert.deepEqual(feHcl.reactants.map((r) => r.coefficient), [1, 2]);
  assert.equal(feHcl.deltaHKJ, -89.1);

  const cCl2 = predictPairwiseReaction('C', 'Cl2');
  assert.equal(cCl2.outcomeKind, 'no-reaction');
  assert.equal(cCl2.products.length, 0);

  const h2Cl2 = predictPairwiseReaction('H2', 'Cl2');
  assert.equal(h2Cl2.products[0].formula, 'HCl');
  assert.equal(h2Cl2.products[0].state, 'g');
  assert.equal(h2Cl2.deltaHKJ, -184.6);

  const ch4Cl2 = predictPairwiseReaction('CH4', 'Cl2');
  assert.equal(ch4Cl2.products[0].formula, 'CCl4');
  assert.equal(ch4Cl2.products[0].state, 'l');
  assert.equal(ch4Cl2.products[1].formula, 'HCl');
  assert.equal(ch4Cl2.products[1].state, 'g');
});

test('all preset and pairwise chemical reactions conserve every element atom-for-atom', () => {
  const sumAtoms = (species: { formula: string; coefficient: number }[]) => {
    const counts = new Map<string, number>();
    for (const sp of species) {
      const res = calculateMolarMass(sp.formula);
      assert.equal(res.ok, true, `Failed parsing ${sp.formula}`);
      for (const row of res.composition) {
        counts.set(
          row.element.symbol,
          (counts.get(row.element.symbol) ?? 0) + row.count * sp.coefficient
        );
      }
    }
    return counts;
  };

  const allReactions = [
    ...PRESET_REACTIONS,
    ...COMBINATION_REACTANTS_A.flatMap((a) =>
      COMBINATION_REACTANTS_B.map((b) => predictPairwiseReaction(a.id, b.id))
    ),
  ];

  for (const rxn of allReactions) {
    if (rxn.outcomeKind === 'no-reaction') continue;
    assert.ok(rxn.products.length > 0, `Missing products on reactive ${rxn.id}`);
    const lhs = sumAtoms(rxn.reactants);
    const rhs = sumAtoms(rxn.products);
    assert.deepEqual(
      Object.fromEntries([...lhs.entries()].sort()),
      Object.fromEntries([...rhs.entries()].sort()),
      `Atom balance mismatch for ${rxn.id}`
    );
  }
});
