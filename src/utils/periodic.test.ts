import test from 'node:test';
import assert from 'node:assert/strict';
import { ELEMENTS } from '../data/elements';
import { ELEMENT_ISOTOPES } from '../data/isotopes';
import {
  countPhasesAtTemperature,
  expandElectronConfiguration,
  filterElementNumbers,
  filterIsotopes,
  formatDensity,
  formatNuclideNotation,
  formatSpeechText,
  formatTemperatureValue,
  getNextElementByArrow,
  getOrbitalBoxes,
  getPhaseAtTemperature,
  getShellBreakdowns,
  kelvinToCelsius,
  pickBestMatchingElement,
  pickPreferredVoice,
} from './periodic';
import { getElementToneFrequency } from './soundEngine';
import {
  clampLocalOffset,
  computeAnimatedNeonPalette,
  computeArrowCursorDeformation,
  computeVelocitySquashStretch,
  getPuttyInsideNeon,
  stepSpring2D,
  stepSpringScalar,
} from './puttyPhysics';

test('dataset contains all 118 unique elements with valid non-overlapping grid coordinates', () => {
  assert.equal(ELEMENTS.length, 118);

  const numbers = new Set<number>();
  const symbols = new Set<string>();
  const coords = new Set<string>();

  const nobleCores: Record<string, number> = {
    '[He]': 2,
    '[Ne]': 10,
    '[Ar]': 18,
    '[Kr]': 36,
    '[Xe]': 54,
    '[Rn]': 86,
  };
  const supMap: Record<string, number> = {
    '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4,
    '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9,
  };

  for (const el of ELEMENTS) {
    assert.ok(el.number >= 1 && el.number <= 118);
    assert.equal(numbers.has(el.number), false, `Duplicate atomic number ${el.number}`);
    numbers.add(el.number);

    assert.equal(symbols.has(el.symbol), false, `Duplicate symbol ${el.symbol}`);
    symbols.add(el.symbol);

    assert.ok(el.gridRow >= 1 && el.gridRow <= 10);
    assert.ok(el.gridCol >= 1 && el.gridCol <= 18);
    const key = `${el.gridRow}:${el.gridCol}`;
    assert.equal(coords.has(key), false, `Overlapping grid cell at ${key}`);
    coords.add(key);

    assert.ok(el.name.length > 0);
    assert.ok(el.summary.length > 20);
    assert.ok(el.shells.length > 0);

    const shellSum = el.shells.reduce((sum, n) => sum + n, 0);
    assert.equal(shellSum, el.number, `Shell sum mismatch for ${el.symbol}`);

    const cfgSum = el.electronConfiguration.split(' ').reduce((sum, part) => {
      if (part.startsWith('[')) {
        return sum + (nobleCores[part] ?? -999);
      }
      const match = part.match(/^\d[spdf]([⁰¹²³⁴⁵⁶⁷⁸⁹]+)$/);
      assert.ok(match, `Invalid orbital notation "${part}" on ${el.symbol}`);
      const count = Number(match[1].split('').map((c) => supMap[c]).join(''));
      return sum + count;
    }, 0);
    assert.equal(cfgSum, el.number, `Electron config sum mismatch for ${el.symbol}`);

    assert.equal(
      getPhaseAtTemperature(el, 298.15),
      el.standardState,
      `Phase at 298.15 K disagrees with standardState on ${el.symbol}`
    );
  }
});

test('getPhaseAtTemperature accurately resolves Solid, Liquid, Gas, and sublimation transitions', () => {
  const mercury = ELEMENTS.find((e) => e.symbol === 'Hg')!;
  const gallium = ELEMENTS.find((e) => e.symbol === 'Ga')!;
  const iron = ELEMENTS.find((e) => e.symbol === 'Fe')!;
  const arsenic = ELEMENTS.find((e) => e.symbol === 'As')!;

  assert.equal(getPhaseAtTemperature(mercury, 298), 'Liquid');
  assert.equal(getPhaseAtTemperature(mercury, 200), 'Solid');
  assert.equal(getPhaseAtTemperature(mercury, 700), 'Gas');

  assert.equal(getPhaseAtTemperature(gallium, 298), 'Solid');
  assert.equal(getPhaseAtTemperature(gallium, 310), 'Liquid');

  assert.equal(getPhaseAtTemperature(iron, 298), 'Solid');
  assert.equal(getPhaseAtTemperature(iron, 2000), 'Liquid');
  assert.equal(getPhaseAtTemperature(iron, 3500), 'Gas');

  assert.equal(getPhaseAtTemperature(arsenic, 298), 'Solid');
  assert.equal(getPhaseAtTemperature(arsenic, 950), 'Gas');

  const roomPhases = countPhasesAtTemperature(ELEMENTS, 298.15);
  assert.equal(
    roomPhases.Solid + roomPhases.Liquid + roomPhases.Gas + roomPhases.Unknown,
    118
  );
  assert.equal(roomPhases.Liquid, 4); // Br, Hg, Cn, Fl
  const hotPhases = countPhasesAtTemperature(ELEMENTS, 5500);
  assert.ok(hotPhases.Gas > roomPhases.Gas);
});

test('filterElementNumbers handles search queries, broad groups, and categories', () => {
  const goldMatch = filterElementNumbers(ELEMENTS, {
    query: 'gold',
    category: 'all',
    broadGroup: 'all',
  });
  assert.deepEqual([...goldMatch], [79]);

  const symbolMatch = filterElementNumbers(ELEMENTS, {
    query: '79',
    category: 'all',
    broadGroup: 'all',
  });
  assert.deepEqual([...symbolMatch], [79]);

  const nobleGases = filterElementNumbers(ELEMENTS, {
    query: '',
    category: 'noble-gas',
    broadGroup: 'all',
  });
  assert.equal(nobleGases.has(2), true);
  assert.equal(nobleGases.has(10), true);
  assert.equal(nobleGases.has(18), true);
  assert.equal(nobleGases.has(1), false);

  const metalloids = filterElementNumbers(ELEMENTS, {
    query: '',
    category: 'all',
    broadGroup: 'metalloids',
  });
  assert.equal(metalloids.has(14), true); // Silicon
  assert.equal(metalloids.has(26), false); // Iron
});

test('pickBestMatchingElement prioritizes exact number, symbol, and name over low-Z substrings', () => {
  const nMatches = filterElementNumbers(ELEMENTS, {
    query: 'N',
    category: 'all',
    broadGroup: 'all',
  });
  assert.equal(pickBestMatchingElement(ELEMENTS, nMatches, 'N')?.number, 7); // Nitrogen, not Hydrogen (#1)

  const liMatches = filterElementNumbers(ELEMENTS, {
    query: 'Li',
    category: 'all',
    broadGroup: 'all',
  });
  assert.equal(pickBestMatchingElement(ELEMENTS, liMatches, 'Li')?.number, 3); // Lithium, not Helium (#2)

  const oMatches = filterElementNumbers(ELEMENTS, {
    query: 'O',
    category: 'all',
    broadGroup: 'all',
  });
  assert.equal(pickBestMatchingElement(ELEMENTS, oMatches, 'O')?.number, 8); // Oxygen, not Boron (#5)

  const heMatches = filterElementNumbers(ELEMENTS, {
    query: 'Helium',
    category: 'all',
    broadGroup: 'all',
  });
  assert.equal(pickBestMatchingElement(ELEMENTS, heMatches, 'Helium')?.number, 2);
});

test('benchmark historical discoverers and physical constants are accurate', () => {
  const h = ELEMENTS.find((e) => e.number === 1)!;
  assert.equal(h.discoveredBy, 'Henry Cavendish');
  assert.equal(h.discoveryYear, '1766');

  const he = ELEMENTS.find((e) => e.number === 2)!;
  assert.equal(he.discoveredBy, 'Pierre Janssen & Norman Lockyer');
  assert.equal(he.discoveryYear, '1868');
  assert.ok(he.summary.includes('25 atm'));

  const b = ELEMENTS.find((e) => e.number === 5)!;
  assert.ok(b.discoveredBy.includes('Gay-Lussac'));
  assert.ok(b.discoveredBy.includes('Thénard'));
  assert.ok(b.discoveredBy.includes('Davy'));
  assert.equal(b.discoveryYear, '1808');

  const y = ELEMENTS.find((e) => e.number === 39)!;
  assert.equal(y.boilingPoint, 3618);
});

test('getNextElementByArrow skips gaps across the periodic table grid', () => {
  // From Hydrogen (1, row 1 col 1) ArrowRight jumps across empty cols 2..17 to Helium (2, row 1 col 18)
  assert.equal(getNextElementByArrow(ELEMENTS, 1, 'ArrowRight'), 2);
  // From Hydrogen ArrowDown moves to Lithium (3, row 2 col 1)
  assert.equal(getNextElementByArrow(ELEMENTS, 1, 'ArrowDown'), 3);
  // From Beryllium (4, row 2 col 2) ArrowRight jumps across gap to Boron (5, row 2 col 13)
  assert.equal(getNextElementByArrow(ELEMENTS, 4, 'ArrowRight'), 5);
  // From Neon (10, row 2 col 18) ArrowUp goes to Helium (2)
  assert.equal(getNextElementByArrow(ELEMENTS, 10, 'ArrowUp'), 2);
});

test('temperature, density, and speech formatting helpers behave predictably', () => {
  assert.equal(kelvinToCelsius(273.15), 0);
  assert.equal(formatTemperatureValue(298.15, 'K'), '298.15 K');
  assert.equal(formatTemperatureValue(298.15, 'C'), '25 °C');
  assert.equal(formatTemperatureValue(null, 'K'), '—');

  assert.equal(formatDensity(19.3), '19.3 g/cm³');
  assert.equal(formatDensity(0.0000899), '0.000090 g/cm³');
  assert.equal(formatDensity(null), '—');

  assert.equal(formatSpeechText({ name: 'Oxygen', number: 8 }, false), 'Oxygen');
  assert.equal(
    formatSpeechText({ name: 'Oxygen', number: 8 }, true),
    'Oxygen, atomic number 8'
  );
});

test('pickPreferredVoice prioritizes local en-US, then other English, then default', () => {
  assert.equal(pickPreferredVoice([]), null);

  const voices = [
    { lang: 'fr-FR', localService: true, name: 'French' },
    { lang: 'en-GB', localService: true, name: 'UK Local' },
    { lang: 'en-US', localService: false, name: 'US Remote' },
    { lang: 'en-US', localService: true, name: 'US Local' },
  ];
  assert.equal(pickPreferredVoice(voices)?.name, 'US Local');

  const noUs = [
    { lang: 'de-DE', localService: true, default: true, name: 'German Default' },
    { lang: 'en-AU', localService: false, name: 'AU Remote' },
  ];
  assert.equal(pickPreferredVoice(noUs)?.name, 'AU Remote');
});

test('getElementToneFrequency returns pleasant audible pentatonic frequencies for all 118 elements', () => {
  for (const el of ELEMENTS) {
    const freq = getElementToneFrequency(el.number, el.category);
    assert.ok(
      Number.isFinite(freq) && freq >= 260 && freq <= 1800,
      `Out-of-range frequency ${freq} for ${el.symbol}`
    );
  }
});

test('puttyPhysics spring integration and squash-stretch deformation behave smoothly', () => {
  let node = { x: 0, y: 0, vx: 0, vy: 0 };
  for (let i = 0; i < 60; i++) {
    node = stepSpring2D(node, 100, 50, 420, 26, 0.016);
  }
  assert.ok(Math.abs(node.x - 100) < 2, `Expected x near 100, got ${node.x}`);
  assert.ok(Math.abs(node.y - 50) < 2, `Expected y near 50, got ${node.y}`);

  const scalar = stepSpringScalar({ value: 0, velocity: 0 }, 0.25, 380, 17, 0.016);
  assert.ok(scalar.value > 0 && scalar.velocity > 0);

  const rest = computeVelocitySquashStretch(0, 0, 0);
  assert.equal(rest.scaleX, 1);
  assert.equal(rest.scaleY, 1);

  const moving = computeVelocitySquashStretch(1000, 0, 0);
  assert.equal(moving.angleDeg, 0);
  assert.ok(moving.scaleX > 1 && moving.scaleY < 1);

  const arrowRight = computeArrowCursorDeformation(1200, 0, 0);
  assert.ok(arrowRight.tiltDeg > 0 && arrowRight.tiltDeg <= 11);
  const arrowLeft = computeArrowCursorDeformation(-1200, 0, 0);
  assert.ok(arrowLeft.tiltDeg < 0 && arrowLeft.tiltDeg >= -11);

  assert.equal(clampLocalOffset(150, 72), 72);
  assert.equal(clampLocalOffset(-150, 72), -72);

  const defaultNeon = getPuttyInsideNeon(null);
  assert.ok(defaultNeon.core.startsWith('#') && defaultNeon.edge.startsWith('#'));

  const p0 = computeAnimatedNeonPalette(0);
  const p180 = computeAnimatedNeonPalette(180);
  const pNeg = computeAnimatedNeonPalette(-30);
  assert.notEqual(p0.core, p180.core);
  assert.ok(p0.core.startsWith('hsl(') && p0.glow.startsWith('hsla('));
  assert.equal(pNeg.core, computeAnimatedNeonPalette(330).core);
});

test('ELEMENT_ISOTOPES covers all 118 elements with consistent stability and decay data', () => {
  for (const el of ELEMENTS) {
    const profile = ELEMENT_ISOTOPES[el.number];
    assert.ok(profile, `Missing isotope profile for ${el.number} ${el.symbol}`);
    assert.ok(
      profile.knownIsotopesCount >= profile.notableIsotopes.length,
      `knownIsotopesCount smaller than notable list for ${el.symbol}`
    );
    assert.ok(profile.notableIsotopes.length >= 1, `Empty isotopes for ${el.symbol}`);

    const listedStable = profile.notableIsotopes.filter((i) => i.isStable).length;
    assert.equal(
      listedStable,
      profile.stableIsotopesCount,
      `Listed stable count mismatch for ${el.number} ${el.symbol}`
    );

    const seenMassNumbers = new Set<number>();
    for (const iso of profile.notableIsotopes) {
      assert.ok(iso.massNumber >= el.number, `Invalid massNumber ${iso.massNumber} for ${el.symbol}`);
      assert.equal(seenMassNumbers.has(iso.massNumber), false, `Duplicate massNumber ${iso.massNumber} on ${el.symbol}`);
      seenMassNumbers.add(iso.massNumber);

      if (iso.isStable) {
        assert.equal(iso.halfLife, 'Stable', `Stable isotope half-life mismatch on ${el.symbol}-${iso.massNumber}`);
        assert.equal(iso.decayMode, '—', `Stable isotope decayMode mismatch on ${el.symbol}-${iso.massNumber}`);
      } else {
        assert.notEqual(iso.halfLife, 'Stable', `Radioisotope marked Stable on ${el.symbol}-${iso.massNumber}`);
        assert.ok(iso.halfLife.trim().length > 0);
        assert.notEqual(iso.decayMode, '—', `Radioisotope missing decayMode on ${el.symbol}-${iso.massNumber}`);
      }
    }
  }
});

test('formatNuclideNotation and filterIsotopes format and filter accurately', () => {
  assert.equal(formatNuclideNotation(14, 'C'), '¹⁴C');
  assert.equal(formatNuclideNotation(235, 'U'), '²³⁵U');
  assert.equal(formatNuclideNotation(1, 'H'), '¹H');

  const carbonIsotopes = ELEMENT_ISOTOPES[6].notableIsotopes;
  assert.equal(filterIsotopes(carbonIsotopes, 'all').length, carbonIsotopes.length);
  assert.deepEqual(
    filterIsotopes(carbonIsotopes, 'stable').map((i) => i.massNumber),
    [12, 13]
  );
  assert.deepEqual(
    filterIsotopes(carbonIsotopes, 'radioactive').map((i) => i.massNumber),
    [11, 14]
  );

  // Technetium (43) has 0 stable isotopes
  assert.equal(filterIsotopes(ELEMENT_ISOTOPES[43].notableIsotopes, 'stable').length, 0);
});

test('getOrbitalBoxes applies Hunds rule pairing across s, p, d, and f subshells', () => {
  assert.deepEqual(getOrbitalBoxes('s', 1), ['single']);
  assert.deepEqual(getOrbitalBoxes('s', 2), ['paired']);
  assert.deepEqual(getOrbitalBoxes('p', 2), ['single', 'single', 'empty']);
  assert.deepEqual(getOrbitalBoxes('p', 4), ['paired', 'single', 'single']);
  assert.deepEqual(getOrbitalBoxes('d', 5), ['single', 'single', 'single', 'single', 'single']);
  assert.deepEqual(getOrbitalBoxes('f', 14), [
    'paired', 'paired', 'paired', 'paired', 'paired', 'paired', 'paired',
  ]);
});

test('getShellBreakdowns matches electron counts per shell across all 118 elements', () => {
  for (const el of ELEMENTS) {
    const expanded = expandElectronConfiguration(el.electronConfiguration);
    assert.ok(expanded.length >= 1);

    const breakdowns = getShellBreakdowns(el);
    assert.equal(breakdowns.length, el.shells.length, `Shell count mismatch for ${el.symbol}`);

    for (let i = 0; i < breakdowns.length; i++) {
      const shell = breakdowns[i];
      assert.equal(shell.n, i + 1);
      assert.equal(shell.isValence, i === breakdowns.length - 1);
      assert.equal(shell.maxCapacity, 2 * shell.n * shell.n);

      const subshellSum = shell.subshells.reduce((sum, s) => sum + s.count, 0);
      assert.equal(
        subshellSum,
        el.shells[i],
        `Shell ${shell.n} subshell sum (${subshellSum}) != shells[${i}] (${el.shells[i]}) on ${el.symbol}`
      );
    }
  }

  // Spot check Copper (29 Cu: [Ar] 3d¹⁰ 4s¹) Aufbau exception
  const copper = ELEMENTS.find((e) => e.symbol === 'Cu')!;
  const cuShells = getShellBreakdowns(copper);
  assert.equal(cuShells[2].electronCount, 18); // M shell: 3s² 3p⁶ 3d¹⁰
  assert.equal(cuShells[3].electronCount, 1);  // N shell: 4s¹
  assert.deepEqual(cuShells[3].subshells[0].boxes, ['single']);
});
