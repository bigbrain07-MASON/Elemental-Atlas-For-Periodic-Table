import test from 'node:test';
import assert from 'node:assert/strict';
import { ELEMENTS } from '../data/elements';
import { ELEMENT_SPECTRA } from '../data/spectra';
import {
  computeLinePositionPercent,
  filterSpectralLines,
  getAxisBounds,
  getSpectralBand,
  getStrongestSpectralLine,
  wavelengthToPhotonEnergyEv,
  wavelengthToRgb,
} from './spectra';

test('ELEMENT_SPECTRA covers all 118 elements with valid sorted optical emission lines', () => {
  assert.equal(Object.keys(ELEMENT_SPECTRA).length, 118);

  for (const el of ELEMENTS) {
    const profile = ELEMENT_SPECTRA[el.number];
    assert.ok(profile, `Missing spectrum profile for ${el.number} ${el.symbol}`);
    assert.ok(
      profile.lines.length >= 3,
      `Expected at least 3 spectral lines for ${el.symbol}`
    );

    let prevNm = 0;
    for (const line of profile.lines) {
      assert.ok(
        line.wavelengthNm >= 190 && line.wavelengthNm <= 930,
        `Out of optical range wavelength for ${el.symbol}: ${line.wavelengthNm}`
      );
      assert.ok(
        line.intensity >= 1 && line.intensity <= 100,
        `Invalid intensity for ${el.symbol}: ${line.intensity}`
      );
      assert.ok(
        line.wavelengthNm >= prevNm,
        `Unsorted wavelengths in ${el.symbol}`
      );
      prevNm = line.wavelengthNm;
    }
  }

  // Verify Hydrogen Balmer H-alpha and Sodium D-line accuracy
  const hLines = ELEMENT_SPECTRA[1].lines;
  assert.ok(hLines.some((l) => Math.abs(l.wavelengthNm - 656.3) < 0.2 && l.intensity === 100));
  assert.ok(hLines.some((l) => Math.abs(l.wavelengthNm - 486.1) < 0.2));

  const naLines = ELEMENT_SPECTRA[11].lines;
  assert.ok(naLines.some((l) => Math.abs(l.wavelengthNm - 589.0) < 0.1 && l.intensity === 100));
  assert.ok(naLines.some((l) => Math.abs(l.wavelengthNm - 589.6) < 0.1));
});

test('wavelengthToPhotonEnergyEv and wavelengthToRgb produce accurate physics & colors', () => {
  // 656.3 nm H-alpha ~ 1.889 eV
  const hAlphaEv = wavelengthToPhotonEnergyEv(656.3);
  assert.ok(Math.abs(hAlphaEv - 1.889) < 0.005);
  assert.equal(wavelengthToPhotonEnergyEv(0), 0);

  // Check spectral bands and RGB endpoints
  assert.equal(getSpectralBand(253.7), 'UV');
  assert.equal(getSpectralBand(410.2), 'Violet');
  assert.equal(getSpectralBand(486.1), 'Blue');
  assert.equal(getSpectralBand(501.6), 'Cyan');
  assert.equal(getSpectralBand(546.1), 'Green');
  assert.equal(getSpectralBand(589.0), 'Yellow');
  assert.equal(getSpectralBand(614.3), 'Orange');
  assert.equal(getSpectralBand(656.3), 'Red');
  assert.equal(getSpectralBand(811.5), 'Near-IR');

  const green = wavelengthToRgb(535);
  assert.ok(green.g > 200 && green.b < 30);

  const red = wavelengthToRgb(656.3);
  assert.ok(red.r === 255 && red.g === 0 && red.b === 0);
});

test('filterSpectralLines, positioning, and strongest-line helpers behave predictably', () => {
  const naLines = ELEMENT_SPECTRA[11].lines;
  const visible = filterSpectralLines(naLines, 'visible');
  const extended = filterSpectralLines(naLines, 'extended');

  assert.ok(extended.length > visible.length);
  assert.ok(visible.every((l) => l.wavelengthNm >= 380 && l.wavelengthNm <= 750));

  const { minNm, maxNm } = getAxisBounds('visible');
  assert.equal(computeLinePositionPercent(380, minNm, maxNm), 0);
  assert.equal(computeLinePositionPercent(750, minNm, maxNm), 100);

  const peak = getStrongestSpectralLine(visible);
  assert.ok(peak && Math.abs(peak.wavelengthNm - 589.0) < 0.1);
});
