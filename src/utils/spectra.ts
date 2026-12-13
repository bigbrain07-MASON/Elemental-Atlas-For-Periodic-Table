import type { SpectralLine, SpectralSourceStatus } from '../data/spectra';

export type SpectralRangeMode = 'visible' | 'extended';
export type SpectrumViewMode = 'emission' | 'absorption';

export type SpectralBand =
  | 'UV'
  | 'Violet'
  | 'Blue'
  | 'Cyan'
  | 'Green'
  | 'Yellow'
  | 'Orange'
  | 'Red'
  | 'Near-IR';

export const VISIBLE_RANGE_NM = { min: 380, max: 750 } as const;
export const EXTENDED_RANGE_NM = { min: 190, max: 930 } as const;

// CODATA exact h * c in eV * nm = 1239.841984...
const HC_EV_NM = 1239.841984;

export function wavelengthToPhotonEnergyEv(wavelengthNm: number): number {
  if (!Number.isFinite(wavelengthNm) || wavelengthNm <= 0) {
    return 0;
  }
  return HC_EV_NM / wavelengthNm;
}

export function getSpectralBand(wavelengthNm: number): SpectralBand {
  if (wavelengthNm < 380) return 'UV';
  if (wavelengthNm < 450) return 'Violet';
  if (wavelengthNm < 495) return 'Blue';
  if (wavelengthNm < 520) return 'Cyan';
  if (wavelengthNm < 565) return 'Green';
  if (wavelengthNm < 590) return 'Yellow';
  if (wavelengthNm < 625) return 'Orange';
  if (wavelengthNm <= 750) return 'Red';
  return 'Near-IR';
}

export function isVisibleWavelength(wavelengthNm: number): boolean {
  return wavelengthNm >= VISIBLE_RANGE_NM.min && wavelengthNm <= VISIBLE_RANGE_NM.max;
}

/**
 * Maps an optical wavelength (nm) to calibrated RGB values using Dan Bruton's
 * visible spectrum approximation, with crisp subdued violet/crimson endpoints
 * for ultraviolet (< 380 nm) and near-infrared (> 750 nm) lines.
 */
export function wavelengthToRgb(wavelengthNm: number): {
  r: number;
  g: number;
  b: number;
  css: string;
} {
  let r = 0;
  let g = 0;
  let b = 0;

  if (wavelengthNm < 380) {
    // Subdued ultraviolet lavender-indigo marker so UV lines remain distinguishable on obsidian
    const t = Math.max(0, Math.min(1, (wavelengthNm - 180) / 200));
    r = 0.42 + 0.14 * t;
    g = 0.25 + 0.15 * t;
    b = 0.72 + 0.22 * t;
  } else if (wavelengthNm < 440) {
    r = -(wavelengthNm - 440) / (440 - 380);
    g = 0;
    b = 1;
  } else if (wavelengthNm < 490) {
    r = 0;
    g = (wavelengthNm - 440) / (490 - 440);
    b = 1;
  } else if (wavelengthNm < 510) {
    r = 0;
    g = 1;
    b = -(wavelengthNm - 510) / (510 - 490);
  } else if (wavelengthNm < 580) {
    r = (wavelengthNm - 510) / (580 - 510);
    g = 1;
    b = 0;
  } else if (wavelengthNm < 645) {
    r = 1;
    g = -(wavelengthNm - 645) / (645 - 580);
    b = 0;
  } else if (wavelengthNm <= 780) {
    r = 1;
    g = 0;
    b = 0;
  } else {
    // Subdued near-IR deep garnet indicator
    r = 0.62;
    g = 0.16;
    b = 0.18;
  }

  let factor = 1;
  if (wavelengthNm >= 380 && wavelengthNm < 420) {
    factor = 0.45 + 0.55 * ((wavelengthNm - 380) / (420 - 380));
  } else if (wavelengthNm > 700 && wavelengthNm <= 780) {
    factor = 0.45 + 0.55 * ((780 - wavelengthNm) / (780 - 700));
  }

  const gamma = 0.82;
  const toByte = (v: number) =>
    v <= 0 ? 0 : Math.min(255, Math.round(255 * Math.pow(v * factor, gamma)));

  const R = toByte(r);
  const G = toByte(g);
  const B = toByte(b);

  return {
    r: R,
    g: G,
    b: B,
    css: `rgb(${R}, ${G}, ${B})`,
  };
}

export function getAxisBounds(rangeMode: SpectralRangeMode): {
  minNm: number;
  maxNm: number;
  ticks: number[];
} {
  if (rangeMode === 'visible') {
    return {
      minNm: VISIBLE_RANGE_NM.min,
      maxNm: VISIBLE_RANGE_NM.max,
      ticks: [400, 460, 520, 580, 640, 700],
    };
  }
  return {
    minNm: EXTENDED_RANGE_NM.min,
    maxNm: EXTENDED_RANGE_NM.max,
    ticks: [240, 380, 520, 650, 780],
  };
}

export function filterSpectralLines(
  lines: readonly SpectralLine[],
  rangeMode: SpectralRangeMode
): SpectralLine[] {
  const { minNm, maxNm } = getAxisBounds(rangeMode);
  return lines.filter((line) => line.wavelengthNm >= minNm && line.wavelengthNm <= maxNm);
}

export function computeLinePositionPercent(
  wavelengthNm: number,
  minNm: number,
  maxNm: number
): number {
  if (maxNm <= minNm) return 0;
  const pct = ((wavelengthNm - minNm) / (maxNm - minNm)) * 100;
  return Math.max(0, Math.min(100, pct));
}

export function getStrongestSpectralLine(
  lines: readonly SpectralLine[]
): SpectralLine | null {
  if (lines.length === 0) return null;
  let best = lines[0];
  for (const line of lines) {
    if (line.intensity > best.intensity) {
      best = line;
    }
  }
  return best;
}

export function getSpectrumGradientStops(
  minNm: number,
  maxNm: number
): { offset: string; color: string }[] {
  const sampleCount = 24;
  const stops: { offset: string; color: string }[] = [];

  for (let i = 0; i <= sampleCount; i++) {
    const ratio = i / sampleCount;
    const nm = minNm + ratio * (maxNm - minNm);
    let color: string;
    if (nm < 380) {
      color = '#120f24';
    } else if (nm > 750) {
      color = '#1d0b0d';
    } else {
      color = wavelengthToRgb(nm).css;
    }
    stops.push({
      offset: `${(ratio * 100).toFixed(1)}%`,
      color,
    });
  }
  return stops;
}

export function formatSpectralSourceLabel(status: SpectralSourceStatus): string {
  switch (status) {
    case 'nist-measured':
      return 'NIST optical lines';
    case 'limited-empirical':
      return 'Limited empirical lines';
    case 'theoretical':
      return 'Theoretical estimates';
  }
}
