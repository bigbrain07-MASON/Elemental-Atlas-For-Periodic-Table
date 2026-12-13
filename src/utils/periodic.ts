import type { ElementCategory, PhysicalState } from '../data/categories';
import type { ChemicalElement } from '../data/elements';
import type { IsotopeEntry } from '../data/isotopes';

export type BroadGroupFilter = 'all' | 'metals' | 'metalloids' | 'nonmetals';
export type TemperatureUnit = 'K' | 'C';

const METAL_CATEGORIES: Set<ElementCategory> = new Set([
  'alkali-metal',
  'alkaline-earth',
  'transition-metal',
  'post-transition',
  'lanthanide',
  'actinide',
]);

const NONMETAL_CATEGORIES: Set<ElementCategory> = new Set([
  'reactive-nonmetal',
  'noble-gas',
]);

export function getPhaseAtTemperature(
  element: Pick<ChemicalElement, 'meltingPoint' | 'boilingPoint' | 'standardState'>,
  tempKelvin: number
): PhysicalState {
  const { meltingPoint, boilingPoint, standardState } = element;

  if (meltingPoint === null && boilingPoint === null) {
    return standardState;
  }

  // Check boiling/sublimation threshold first so sublimating elements (e.g. As where bp < mp) become Gas above bp
  if (boilingPoint !== null && tempKelvin >= boilingPoint) {
    return 'Gas';
  }

  if (meltingPoint !== null && tempKelvin < meltingPoint) {
    return 'Solid';
  }

  if (
    meltingPoint !== null &&
    boilingPoint !== null &&
    tempKelvin >= meltingPoint &&
    tempKelvin < boilingPoint
  ) {
    return 'Liquid';
  }

  // Edge case: meltingPoint known, boilingPoint null (e.g. Fm..Lr)
  if (meltingPoint !== null && boilingPoint === null) {
    return tempKelvin < meltingPoint ? 'Solid' : 'Liquid';
  }

  // Edge case: meltingPoint null, boilingPoint known
  if (meltingPoint === null && boilingPoint !== null) {
    return tempKelvin >= boilingPoint ? 'Gas' : 'Solid';
  }

  return standardState;
}

export interface PhaseCounts {
  Solid: number;
  Liquid: number;
  Gas: number;
  Unknown: number;
}

export function countPhasesAtTemperature(
  elements: Pick<ChemicalElement, 'meltingPoint' | 'boilingPoint' | 'standardState'>[],
  tempKelvin: number
): PhaseCounts {
  const counts: PhaseCounts = {
    Solid: 0,
    Liquid: 0,
    Gas: 0,
    Unknown: 0,
  };

  for (const el of elements) {
    const phase = getPhaseAtTemperature(el, tempKelvin);
    counts[phase] += 1;
  }

  return counts;
}

export function kelvinToCelsius(kelvin: number): number {
  return Number((kelvin - 273.15).toFixed(2));
}

export function formatTemperatureValue(
  kelvin: number | null,
  unit: TemperatureUnit
): string {
  if (kelvin === null) {
    return '—';
  }
  if (unit === 'K') {
    return `${Number(kelvin.toFixed(2))} K`;
  }
  return `${kelvinToCelsius(kelvin)} °C`;
}

export function matchesBroadGroup(
  category: ElementCategory,
  groupFilter: BroadGroupFilter
): boolean {
  if (groupFilter === 'all') {
    return true;
  }
  if (groupFilter === 'metals') {
    return METAL_CATEGORIES.has(category);
  }
  if (groupFilter === 'metalloids') {
    return category === 'metalloid';
  }
  return NONMETAL_CATEGORIES.has(category);
}

export interface ElementFilterOptions {
  query: string;
  category: ElementCategory | 'all';
  broadGroup: BroadGroupFilter;
}

export function filterElementNumbers(
  elements: ChemicalElement[],
  options: ElementFilterOptions
): Set<number> {
  const normalizedQuery = options.query.trim().toLowerCase();
  const matched = new Set<number>();

  for (const el of elements) {
    if (!matchesBroadGroup(el.category, options.broadGroup)) {
      continue;
    }
    if (options.category !== 'all' && el.category !== options.category) {
      continue;
    }
    if (normalizedQuery.length > 0) {
      const matchesName = el.name.toLowerCase().includes(normalizedQuery);
      const matchesSymbol = el.symbol.toLowerCase().includes(normalizedQuery);
      const matchesNumber = String(el.number) === normalizedQuery;
      if (!matchesName && !matchesSymbol && !matchesNumber) {
        continue;
      }
    }
    matched.add(el.number);
  }

  return matched;
}

export function pickBestMatchingElement(
  elements: ChemicalElement[],
  matchedNumbers: Set<number>,
  query: string
): ChemicalElement | null {
  if (matchedNumbers.size === 0) {
    return null;
  }

  const q = query.trim().toLowerCase();
  const candidates = elements.filter((el) => matchedNumbers.has(el.number));
  if (candidates.length === 0) {
    return null;
  }
  if (!q) {
    return candidates[0];
  }

  let best = candidates[0];
  let bestRank = 99;

  for (const el of candidates) {
    const sym = el.symbol.toLowerCase();
    const name = el.name.toLowerCase();
    let rank = 5;
    if (String(el.number) === q) {
      rank = 0;
    } else if (sym === q) {
      rank = 1;
    } else if (name === q) {
      rank = 2;
    } else if (name.startsWith(q)) {
      rank = 3;
    } else if (sym.startsWith(q)) {
      rank = 4;
    }

    if (rank < bestRank) {
      bestRank = rank;
      best = el;
      if (rank === 0) break;
    }
  }

  return best;
}

export function getNextElementByArrow(
  elements: ChemicalElement[],
  currentNumber: number,
  key: 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown'
): number {
  const current = elements.find((el) => el.number === currentNumber);
  if (!current) {
    return currentNumber;
  }

  const dr = key === 'ArrowUp' ? -1 : key === 'ArrowDown' ? 1 : 0;
  const dc = key === 'ArrowLeft' ? -1 : key === 'ArrowRight' ? 1 : 0;

  let row = current.gridRow;
  let col = current.gridCol;

  // Step through empty grid slots up to the table edges (rows 1..10, cols 1..18)
  for (let step = 0; step < 18; step++) {
    row += dr;
    col += dc;
    if (row < 1 || row > 10 || col < 1 || col > 18) {
      break;
    }
    const candidate = elements.find(
      (el) => el.gridRow === row && el.gridCol === col
    );
    if (candidate) {
      return candidate.number;
    }
  }

  // Fallback for horizontal movement: sequential atomic number
  if (key === 'ArrowRight') {
    return Math.min(118, currentNumber + 1);
  }
  if (key === 'ArrowLeft') {
    return Math.max(1, currentNumber - 1);
  }

  return currentNumber;
}

export function formatSpeechText(
  element: Pick<ChemicalElement, 'name' | 'number'>,
  includeAtomicNumber = false
): string {
  return includeAtomicNumber
    ? `${element.name}, atomic number ${element.number}`
    : element.name;
}

export function formatDensity(density: number | null): string {
  if (density === null) {
    return '—';
  }
  if (density < 0.01) {
    return `${density.toFixed(6)} g/cm³`;
  }
  return `${density.toFixed(3).replace(/\.?0+$/, '')} g/cm³`;
}

export interface VoiceCandidate {
  lang: string;
  localService?: boolean;
  default?: boolean;
  name?: string;
}

export type IsotopeFilter = 'all' | 'stable' | 'radioactive';

const SUPERSCRIPT_DIGITS = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹'] as const;

export function formatNuclideNotation(massNumber: number, symbol: string): string {
  const digits = String(Math.max(0, Math.round(massNumber)))
    .split('')
    .map((ch) => SUPERSCRIPT_DIGITS[Number(ch)] ?? ch)
    .join('');
  return `${digits}${symbol}`;
}

export function filterIsotopes(
  isotopes: readonly IsotopeEntry[],
  filter: IsotopeFilter
): IsotopeEntry[] {
  if (filter === 'all') {
    return [...isotopes];
  }
  if (filter === 'stable') {
    return isotopes.filter((iso) => iso.isStable);
  }
  return isotopes.filter((iso) => !iso.isStable);
}

export type SubshellOrbitalType = 's' | 'p' | 'd' | 'f';
export type OrbitalBoxState = 'paired' | 'single' | 'empty';

export interface SubshellBreakdown {
  token: string;
  n: number;
  type: SubshellOrbitalType;
  count: number;
  maxCount: number;
  boxes: OrbitalBoxState[];
}

export interface ShellBreakdown {
  n: number;
  letter: string;
  electronCount: number;
  maxCapacity: number;
  isValence: boolean;
  subshells: SubshellBreakdown[];
}

const SHELL_LETTERS = ['K', 'L', 'M', 'N', 'O', 'P', 'Q'] as const;

const NOBLE_CORE_EXPANSIONS: Record<string, string> = {
  '[He]': '1s²',
  '[Ne]': '1s² 2s² 2p⁶',
  '[Ar]': '1s² 2s² 2p⁶ 3s² 3p⁶',
  '[Kr]': '1s² 2s² 2p⁶ 3s² 3p⁶ 3d¹⁰ 4s² 4p⁶',
  '[Xe]': '1s² 2s² 2p⁶ 3s² 3p⁶ 3d¹⁰ 4s² 4p⁶ 4d¹⁰ 5s² 5p⁶',
  '[Rn]': '1s² 2s² 2p⁶ 3s² 3p⁶ 3d¹⁰ 4s² 4p⁶ 4d¹⁰ 5s² 5p⁶ 4f¹⁴ 5d¹⁰ 6s² 6p⁶',
};

const SUPERSCRIPT_VALUES: Record<string, string> = {
  '⁰': '0',
  '¹': '1',
  '²': '2',
  '³': '3',
  '⁴': '4',
  '⁵': '5',
  '⁶': '6',
  '⁷': '7',
  '⁸': '8',
  '⁹': '9',
};

const ORBITAL_COUNTS: Record<SubshellOrbitalType, number> = {
  s: 1,
  p: 3,
  d: 5,
  f: 7,
};

export function expandElectronConfiguration(config: string): string[] {
  const tokens: string[] = [];
  for (const part of config.trim().split(/\s+/)) {
    if (!part) continue;
    const expanded = NOBLE_CORE_EXPANSIONS[part];
    if (expanded) {
      tokens.push(...expanded.split(/\s+/));
    } else {
      tokens.push(part);
    }
  }
  return tokens;
}

export function getOrbitalBoxes(
  type: SubshellOrbitalType,
  electronCount: number
): OrbitalBoxState[] {
  const orbitalCount = ORBITAL_COUNTS[type];
  const clamped = Math.max(0, Math.min(orbitalCount * 2, electronCount));
  const boxes: OrbitalBoxState[] = [];

  for (let i = 0; i < orbitalCount; i++) {
    if (clamped >= orbitalCount + i + 1) {
      boxes.push('paired');
    } else if (clamped >= i + 1) {
      boxes.push('single');
    } else {
      boxes.push('empty');
    }
  }
  return boxes;
}

const SUBSHELL_ORDER: Record<SubshellOrbitalType, number> = {
  s: 0,
  p: 1,
  d: 2,
  f: 3,
};

export function getShellBreakdowns(
  element: Pick<ChemicalElement, 'electronConfiguration' | 'shells'>
): ShellBreakdown[] {
  const expandedTokens = expandElectronConfiguration(element.electronConfiguration);
  const byShell = new Map<number, SubshellBreakdown[]>();

  for (const token of expandedTokens) {
    const match = token.match(/^(\d)([spdf])([⁰¹²³⁴⁵⁶⁷⁸⁹]+)$/);
    if (!match) continue;
    const n = Number(match[1]);
    const type = match[2] as SubshellOrbitalType;
    const count = Number(
      match[3]
        .split('')
        .map((c) => SUPERSCRIPT_VALUES[c] ?? '0')
        .join('')
    );
    const maxCount = ORBITAL_COUNTS[type] * 2;
    const list = byShell.get(n) ?? [];
    list.push({
      token,
      n,
      type,
      count,
      maxCount,
      boxes: getOrbitalBoxes(type, count),
    });
    byShell.set(n, list);
  }

  return element.shells.map((electronCount, idx) => {
    const n = idx + 1;
    const subshells = (byShell.get(n) ?? []).sort(
      (a, b) => SUBSHELL_ORDER[a.type] - SUBSHELL_ORDER[b.type]
    );
    return {
      n,
      letter: SHELL_LETTERS[idx] ?? `n${n}`,
      electronCount,
      maxCapacity: 2 * n * n,
      isValence: idx === element.shells.length - 1,
      subshells,
    };
  });
}

export function pickPreferredVoice<T extends VoiceCandidate>(
  voices: readonly T[]
): T | null {
  if (voices.length === 0) {
    return null;
  }

  return (
    voices.find((v) => v.lang === 'en-US' && v.localService) ??
    voices.find((v) => v.lang === 'en-US') ??
    voices.find((v) => v.lang.toLowerCase().startsWith('en-') && v.localService) ??
    voices.find((v) => v.lang.toLowerCase().startsWith('en')) ??
    voices.find((v) => v.default) ??
    voices[0]
  );
}
