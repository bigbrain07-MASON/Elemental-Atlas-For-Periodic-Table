import type { ChemicalElement } from '../data/elements';
import {
  ELEMENT_IONIZATION,
  type IonizationSourceStatus,
} from '../data/ionization';

export type IonizationUnit = 'eV' | 'kJ/mol';
export type IonizationChartMode = 'across-groups' | 'down-group' | 'successive';
export type IonizationScaleMode = 'linear' | 'log';

export const EV_TO_KJ_MOL = 96.4853321;

export function convertIonizationEnergy(
  energyEv: number,
  unit: IonizationUnit
): number {
  if (!Number.isFinite(energyEv)) return 0;
  return unit === 'eV' ? energyEv : energyEv * EV_TO_KJ_MOL;
}

export function formatIonizationEnergy(
  energyEv: number | null | undefined,
  unit: IonizationUnit
): string {
  if (energyEv === null || energyEv === undefined || !Number.isFinite(energyEv)) {
    return '—';
  }
  const value = convertIonizationEnergy(energyEv, unit);
  if (unit === 'eV') {
    return value >= 100 ? `${value.toFixed(1)} eV` : `${value.toFixed(2)} eV`;
  }
  return `${Math.round(value).toLocaleString('en-US')} kJ/mol`;
}

export interface CoreJumpInfo {
  /** 1-based ionization order where core penetration occurs (e.g. 2 for Na, 3 for Mg) */
  jumpOrder: number;
  /** Number of valence electrons before the core jump */
  valenceElectrons: number;
  /** Ratio IE_jump / IE_prev */
  ratio: number;
}

function getNobleGasValenceCount(element: ChemicalElement): number | null {
  if (element.number <= 2) return null; // H and He have only the 1s valence shell
  if (element.group === null) return null; // f-series elements do not expose core jump in IE1..IE6
  if (element.group >= 1 && element.group <= 4) {
    return element.group;
  }
  if (element.group >= 13 && element.group <= 18) {
    return element.shells[element.shells.length - 1] ?? null;
  }
  // Groups 5-12 have >=5 d+s electrons; IE1..IE6 cannot reach noble-gas core without >=5 removals
  return element.group;
}

export function detectCoreShellJump(
  potentialsEv: readonly number[],
  element?: ChemicalElement
): CoreJumpInfo | null {
  if (potentialsEv.length < 2) return null;

  if (element) {
    const expectedValence = getNobleGasValenceCount(element);
    if (expectedValence === null || potentialsEv.length <= expectedValence) {
      return null;
    }
    const prev = potentialsEv[expectedValence - 1];
    const curr = potentialsEv[expectedValence];
    if (prev <= 0) return null;
    const ratio = curr / prev;
    if (ratio < 2.25) return null;
    return {
      jumpOrder: expectedValence + 1,
      valenceElectrons: expectedValence,
      ratio,
    };
  }

  let bestIdx = -1;
  let bestRatio = 0;

  for (let i = 1; i < potentialsEv.length; i++) {
    const prev = potentialsEv[i - 1];
    const curr = potentialsEv[i];
    if (prev <= 0) continue;
    const ratio = curr / prev;
    if (ratio > bestRatio) {
      bestRatio = ratio;
      bestIdx = i;
    }
  }

  if (bestIdx < 1 || bestRatio < 3.45) {
    return null;
  }

  return {
    jumpOrder: bestIdx + 1,
    valenceElectrons: bestIdx,
    ratio: bestRatio,
  };
}

export interface GroupSeriesPoint {
  element: ChemicalElement;
  xLabel: string;
  potentialsEv: number[];
  status: IonizationSourceStatus;
}

export interface ComparisonSeriesResult {
  title: string;
  axisTitle: string;
  points: GroupSeriesPoint[];
}

export function getAcrossGroupsSeries(
  elements: readonly ChemicalElement[],
  activeElement: ChemicalElement
): ComparisonSeriesResult {
  if (activeElement.category === 'lanthanide') {
    const lanth = elements
      .filter((el) => el.category === 'lanthanide')
      .sort((a, b) => a.number - b.number);
    return {
      title: 'Lanthanide Series (4f)',
      axisTitle: 'Atomic Number (La–Lu)',
      points: lanth.map((el) => ({
        element: el,
        xLabel: el.symbol,
        potentialsEv: ELEMENT_IONIZATION[el.number]?.potentialsEv ?? [],
        status: ELEMENT_IONIZATION[el.number]?.status ?? 'unmeasured',
      })),
    };
  }

  if (activeElement.category === 'actinide') {
    const act = elements
      .filter((el) => el.category === 'actinide')
      .sort((a, b) => a.number - b.number);
    return {
      title: 'Actinide Series (5f)',
      axisTitle: 'Atomic Number (Ac–Lr)',
      points: act.map((el) => ({
        element: el,
        xLabel: el.symbol,
        potentialsEv: ELEMENT_IONIZATION[el.number]?.potentialsEv ?? [],
        status: ELEMENT_IONIZATION[el.number]?.status ?? 'unmeasured',
      })),
    };
  }

  const periodElements = elements
    .filter((el) => el.period === activeElement.period && el.group !== null)
    .sort((a, b) => (a.group ?? 0) - (b.group ?? 0));

  return {
    title: `Period ${activeElement.period} Across Groups`,
    axisTitle: 'IUPAC Group',
    points: periodElements.map((el) => ({
      element: el,
      xLabel: String(el.group ?? el.symbol),
      potentialsEv: ELEMENT_IONIZATION[el.number]?.potentialsEv ?? [],
      status: ELEMENT_IONIZATION[el.number]?.status ?? 'unmeasured',
    })),
  };
}

export function getDownGroupSeries(
  elements: readonly ChemicalElement[],
  activeElement: ChemicalElement
): ComparisonSeriesResult {
  if (activeElement.group === null) {
    return getAcrossGroupsSeries(elements, activeElement);
  }

  const groupElements = elements
    .filter((el) => el.group === activeElement.group)
    .sort((a, b) => a.period - b.period);

  return {
    title: `Group ${activeElement.group} Down Periods`,
    axisTitle: 'Period',
    points: groupElements.map((el) => ({
      element: el,
      xLabel: `P${el.period}·${el.symbol}`,
      potentialsEv: ELEMENT_IONIZATION[el.number]?.potentialsEv ?? [],
      status: ELEMENT_IONIZATION[el.number]?.status ?? 'unmeasured',
    })),
  };
}

export function computeYNormalized(
  value: number,
  minVal: number,
  maxVal: number,
  scale: IonizationScaleMode
): number {
  if (!Number.isFinite(value) || maxVal <= minVal) return 0;
  if (scale === 'log') {
    const safeMin = Math.max(1, minVal);
    const safeMax = Math.max(safeMin * 1.1, maxVal);
    const safeVal = Math.max(safeMin, Math.min(safeMax, value));
    const logMin = Math.log10(safeMin);
    const logMax = Math.log10(safeMax);
    return (Math.log10(safeVal) - logMin) / Math.max(0.001, logMax - logMin);
  }
  return Math.max(0, Math.min(1, (value - minVal) / (maxVal - minVal)));
}

export function getIonOrderLabel(orderIndex: number): string {
  const subscripts = ['₁', '₂', '₃', '₄', '₅', '₆'] as const;
  return `IE${subscripts[orderIndex] ?? String(orderIndex + 1)}`;
}

export function getIonTransitionLabel(symbol: string, orderIndex: number): string {
  const charge = (n: number) => {
    if (n === 0) return '';
    if (n === 1) return '⁺';
    const sup = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹'];
    return `${sup[n] ?? n}⁺`;
  };
  return `${symbol}${charge(orderIndex)} → ${symbol}${charge(orderIndex + 1)}`;
}

export function formatIonizationSourceLabel(
  status: IonizationSourceStatus
): string {
  switch (status) {
    case 'nist-empirical':
      return 'NIST empirical';
    case 'estimated':
      return 'Relativistic estimate';
    case 'unmeasured':
      return 'Unmeasured';
  }
}
