import {
  ELEMENT_ELECTRONEGATIVITY,
  type ElectronegativityStatus,
  type ElementElectronegativityProfile,
} from '../data/electronegativity';
import type { ChemicalElement } from '../data/elements';

export type ElectronegativityScaleId = 'pauling' | 'mulliken' | 'allredRochow';
export type ElectronegativityViewMode = 'period' | 'group' | 'bond';

export interface ElectronegativitySeriesPoint {
  element: ChemicalElement;
  profile: ElementElectronegativityProfile;
}

export interface ElectronegativitySeries {
  title: string;
  points: ElectronegativitySeriesPoint[];
}

export interface BondPolarityAnalysis {
  deltaChi: number;
  percentIonic: number;
  character: 'Nonpolar Covalent' | 'Polar Covalent' | 'Ionic';
  higherElement: ChemicalElement;
  lowerElement: ChemicalElement;
}

export interface ScaleSpreadSummary {
  min: number;
  max: number;
  spread: number;
  mean: number;
  availableCount: number;
}

export function computeMullikenElectronegativity(
  ionizationEnergyEv: number,
  electronAffinityEv: number
): { mullikenEv: number; paulingEq: number } {
  const safeEa = Math.max(0, electronAffinityEv);
  const mullikenEv = Number(((ionizationEnergyEv + safeEa) / 2).toFixed(2));
  const paulingEq = Number((0.187 * (ionizationEnergyEv + safeEa) + 0.17).toFixed(2));
  return { mullikenEv, paulingEq };
}

export function getScaleAlignedValue(
  profile: ElementElectronegativityProfile | undefined,
  scale: ElectronegativityScaleId
): number | null {
  if (!profile) return null;
  switch (scale) {
    case 'pauling':
      return profile.pauling;
    case 'mulliken':
      return profile.mullikenPaulingEq;
    case 'allredRochow':
      return profile.allredRochow;
  }
}

export function computeScaleSpread(
  profile: ElementElectronegativityProfile | undefined
): ScaleSpreadSummary | null {
  if (!profile) return null;
  const vals = [profile.pauling, profile.mullikenPaulingEq, profile.allredRochow].filter(
    (v): v is number => v !== null
  );
  if (vals.length === 0) return null;
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const mean = Number((vals.reduce((sum, v) => sum + v, 0) / vals.length).toFixed(2));
  return {
    min,
    max,
    spread: Number((max - min).toFixed(2)),
    mean,
    availableCount: vals.length,
  };
}

export function getBestReferenceChi(
  profile: ElementElectronegativityProfile | undefined
): { value: number; sourceLabel: string } | null {
  if (!profile) return null;
  if (profile.pauling !== null) return { value: profile.pauling, sourceLabel: 'Pauling' };
  if (profile.mullikenPaulingEq !== null) {
    return { value: profile.mullikenPaulingEq, sourceLabel: 'Mulliken eq.' };
  }
  if (profile.allredRochow !== null) {
    return { value: profile.allredRochow, sourceLabel: 'Allred–Rochow' };
  }
  return null;
}

export function analyzeBondPolarity(
  elementA: ChemicalElement,
  chiA: number,
  elementB: ChemicalElement,
  chiB: number
): BondPolarityAnalysis {
  const deltaChi = Number(Math.abs(chiA - chiB).toFixed(2));
  const percentIonic = Number(((1 - Math.exp(-0.25 * deltaChi * deltaChi)) * 100).toFixed(1));
  const character: BondPolarityAnalysis['character'] =
    deltaChi < 0.4
      ? 'Nonpolar Covalent'
      : deltaChi < 1.7
        ? 'Polar Covalent'
        : 'Ionic';

  const higherElement = chiA >= chiB ? elementA : elementB;
  const lowerElement = chiA >= chiB ? elementB : elementA;

  return {
    deltaChi,
    percentIonic,
    character,
    higherElement,
    lowerElement,
  };
}

export function getPeriodElectronegativitySeries(
  elements: ChemicalElement[],
  target: ChemicalElement
): ElectronegativitySeries {
  // For f-series elements (group === null), show representative Period elements in main blocks OR Period 6/7 f-series cleanly
  const sameSeries =
    target.group === null
      ? elements.filter((el) => el.period === target.period && el.group === null)
      : elements.filter((el) => el.period === target.period && el.group !== null);

  // Keep dense 18-column d-block periods crisp? Actually 18 points fits our SVG cleanly (just like IonizationTrendExplorer)!
  const ordered = [...sameSeries].sort((a, b) => a.number - b.number);
  return {
    title:
      target.group === null
        ? `Period ${target.period} f-Series`
        : `Period ${target.period} Across Groups`,
    points: ordered.map((el) => ({
      element: el,
      profile: ELEMENT_ELECTRONEGATIVITY[el.number],
    })),
  };
}

export function getGroupElectronegativitySeries(
  elements: ChemicalElement[],
  target: ChemicalElement
): ElectronegativitySeries {
  if (target.group === null) {
    return getPeriodElectronegativitySeries(elements, target);
  }
  const ordered = elements
    .filter((el) => el.group === target.group)
    .sort((a, b) => a.period - b.period);

  return {
    title: `Group ${target.group} Down Periods`,
    points: ordered.map((el) => ({
      element: el,
      profile: ELEMENT_ELECTRONEGATIVITY[el.number],
    })),
  };
}

export function formatElectronegativityStatusLabel(status: ElectronegativityStatus): string {
  switch (status) {
    case 'empirical':
      return 'Calibrated scales';
    case 'noble-inert':
      return 'Closed-shell octet';
    case 'unmeasured':
      return 'Unmeasured transactinide';
  }
}
