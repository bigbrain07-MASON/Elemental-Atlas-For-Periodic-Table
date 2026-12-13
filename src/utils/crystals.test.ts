import test from 'node:test';
import assert from 'node:assert/strict';
import { ELEMENTS } from '../data/elements';
import { ELEMENT_CRYSTALS } from '../data/crystals';
import {
  buildUnitCellGeometry,
  computeLatticeBasisVectors,
  formatCrystalStatusLabel,
  formatLatticeAngles,
  formatLatticeConstants,
} from './crystals';

test('ELEMENT_CRYSTALS covers all 118 elements with valid lattice constants and coordination numbers', () => {
  assert.equal(ELEMENTS.length, 118);

  for (const el of ELEMENTS) {
    const profile = ELEMENT_CRYSTALS[el.number];
    assert.ok(profile, `Missing crystal profile for ${el.symbol} (#${el.number})`);
    assert.equal(profile.atomicNumber, el.number);
    assert.ok(profile.aPm > 100 && profile.bPm > 100 && profile.cPm > 100);
    assert.ok(profile.alphaDeg >= 45 && profile.alphaDeg <= 135);
    assert.ok(profile.betaDeg >= 45 && profile.betaDeg <= 135);
    assert.ok(profile.gammaDeg >= 45 && profile.gammaDeg <= 135);
    assert.ok(profile.coordinationNumber >= 1 && profile.coordinationNumber <= 16);
    assert.ok(profile.atomsPerUnitCell >= 1);
    assert.ok(profile.spaceGroup.length > 0);
    assert.ok(profile.pearsonSymbol.length >= 3);
  }
});

test('flagship crystal archetypes match standard crystallography', () => {
  assert.equal(ELEMENT_CRYSTALS[29].archetype, 'fcc'); // Copper
  assert.equal(ELEMENT_CRYSTALS[29].coordinationNumber, 12);
  assert.equal(ELEMENT_CRYSTALS[29].packingEfficiencyPct, 74);

  assert.equal(ELEMENT_CRYSTALS[26].archetype, 'bcc'); // Iron
  assert.equal(ELEMENT_CRYSTALS[26].coordinationNumber, 8);
  assert.equal(ELEMENT_CRYSTALS[26].packingEfficiencyPct, 68);

  assert.equal(ELEMENT_CRYSTALS[22].archetype, 'hcp'); // Titanium
  assert.equal(ELEMENT_CRYSTALS[22].coordinationNumber, 12);

  assert.equal(ELEMENT_CRYSTALS[14].archetype, 'diamond'); // Silicon
  assert.equal(ELEMENT_CRYSTALS[14].coordinationNumber, 4);
  assert.equal(ELEMENT_CRYSTALS[14].packingEfficiencyPct, 34);

  assert.equal(ELEMENT_CRYSTALS[84].archetype, 'sc'); // Polonium
  assert.equal(ELEMENT_CRYSTALS[84].coordinationNumber, 6);
  assert.equal(ELEMENT_CRYSTALS[84].packingEfficiencyPct, 52);
});

test('buildUnitCellGeometry produces exact coordination bonds and finite 3D coordinates across archetypes', () => {
  const fcc = buildUnitCellGeometry(ELEMENT_CRYSTALS[29]); // Cu
  assert.equal(fcc.renderedCoordinationCount, 12);
  assert.equal(fcc.cellEdges.length, 12);

  const bcc = buildUnitCellGeometry(ELEMENT_CRYSTALS[26]); // Fe
  assert.equal(bcc.renderedCoordinationCount, 8);
  assert.equal(bcc.cellEdges.length, 12);

  const hcp = buildUnitCellGeometry(ELEMENT_CRYSTALS[12]); // Mg
  assert.equal(hcp.renderedCoordinationCount, 12);
  assert.ok(hcp.cellEdges.length >= 18);

  const diamond = buildUnitCellGeometry(ELEMENT_CRYSTALS[6]); // C
  assert.equal(diamond.renderedCoordinationCount, 4);
  assert.equal(diamond.bonds.length, 16); // 4 tetrahedral centers * 4 bonds

  const sc = buildUnitCellGeometry(ELEMENT_CRYSTALS[84]); // Po
  assert.equal(sc.renderedCoordinationCount, 6);

  // Verify every generated vertex across all 118 elements is finite
  for (const el of ELEMENTS) {
    const geom = buildUnitCellGeometry(ELEMENT_CRYSTALS[el.number]);
    assert.ok(geom.atoms.length >= 5, `Expected atoms for ${el.symbol}`);
    for (const atom of geom.atoms) {
      assert.ok(atom.position.every(Number.isFinite));
    }
    for (const [s, e] of geom.cellEdges) {
      assert.ok(s.every(Number.isFinite) && e.every(Number.isFinite));
    }
  }
});

test('lattice basis vectors and formatting helpers behave accurately', () => {
  const cuBasis = computeLatticeBasisVectors(ELEMENT_CRYSTALS[29]);
  assert.ok(Math.abs(cuBasis.aVec[0] - 1.55) < 1e-6);

  assert.equal(formatLatticeConstants(ELEMENT_CRYSTALS[29]), 'a = 361.5 pm');
  assert.equal(formatLatticeConstants(ELEMENT_CRYSTALS[12]), 'a=320.9, c=521.1 pm');
  assert.equal(formatLatticeConstants(ELEMENT_CRYSTALS[31]), '452 × 766 × 453 pm');

  assert.equal(formatLatticeAngles(ELEMENT_CRYSTALS[29]), 'α = β = γ = 90°');
  assert.equal(formatLatticeAngles(ELEMENT_CRYSTALS[12]), 'α=β=90°, γ=120°');
  assert.equal(formatLatticeAngles(ELEMENT_CRYSTALS[80]), 'α=β=γ=70.5°');

  assert.equal(formatCrystalStatusLabel('empirical'), 'Experimental XRD');
  assert.equal(formatCrystalStatusLabel('cryogenic'), 'Cryogenic solid');
  assert.equal(formatCrystalStatusLabel('predicted'), 'DFT predicted');
});
