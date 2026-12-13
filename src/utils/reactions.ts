import { ELEMENTS, type ChemicalElement } from '../data/elements';
import { calculateMolarMass, formatFormulaWithSubscripts } from './molarMass';

export type ReactionCategory =
  | 'Synthesis'
  | 'Combustion'
  | 'Acid–Base'
  | 'Single Displacement'
  | 'Precipitation'
  | 'Decomposition'
  | 'Redox';

export type ReactionOutcomeKind =
  | 'vigorous-exothermic'
  | 'exothermic'
  | 'endothermic'
  | 'activation-required'
  | 'no-reaction';

export interface ReactionSpeciesSpec {
  formula: string;
  coefficient: number;
  state: 's' | 'l' | 'g' | 'aq';
  name?: string;
}

export interface ReactionDefinition {
  id: string;
  title: string;
  category: ReactionCategory;
  outcomeKind: ReactionOutcomeKind;
  /** Standard enthalpy of reaction in kJ per mole of reaction extent (negative = exothermic) */
  deltaHKJ: number | null;
  minTempK: number;
  summary: string;
  reactants: ReactionSpeciesSpec[];
  products: ReactionSpeciesSpec[];
  defaultMoles: number[];
}

export interface StoichiometrySpeciesResult {
  formula: string;
  formattedFormula: string;
  name: string;
  coefficient: number;
  state: 's' | 'l' | 'g' | 'aq';
  molarMass: number;
  initialMoles: number;
  initialGrams: number;
  consumedMoles: number;
  remainingMoles: number;
  remainingGrams: number;
  producedMoles: number;
  producedGrams: number;
  isLimiting: boolean;
  primaryElement: ChemicalElement | null;
}

export interface StoichiometryOutcome {
  extentMoles: number;
  limitingIndices: number[];
  isStoichiometricMatch: boolean;
  reactantResults: StoichiometrySpeciesResult[];
  productResults: StoichiometrySpeciesResult[];
  heatReleasedKJ: number | null;
  outcomeLabel: string;
  thermalStatus: 'Exothermic' | 'Endothermic' | 'Thermoneutral' | 'No Reaction';
  tempReady: boolean;
}

export interface CombinationPreset {
  id: string;
  label: string;
  formula: string;
  state: 's' | 'l' | 'g' | 'aq';
  kind: 'alkali' | 'alkaline' | 'metal' | 'noble-metal' | 'halogen' | 'chalcogen' | 'nonmetal' | 'noble-gas' | 'acid' | 'water';
  valence?: number;
  elementNumber?: number;
}

export const COMBINATION_REACTANTS_A: CombinationPreset[] = [
  { id: 'H2', label: 'H₂ (Hydrogen)', formula: 'H2', state: 'g', kind: 'nonmetal', valence: 1, elementNumber: 1 },
  { id: 'Na', label: 'Na (Sodium)', formula: 'Na', state: 's', kind: 'alkali', valence: 1, elementNumber: 11 },
  { id: 'Mg', label: 'Mg (Magnesium)', formula: 'Mg', state: 's', kind: 'alkaline', valence: 2, elementNumber: 12 },
  { id: 'Al', label: 'Al (Aluminum)', formula: 'Al', state: 's', kind: 'metal', valence: 3, elementNumber: 13 },
  { id: 'Fe', label: 'Fe (Iron)', formula: 'Fe', state: 's', kind: 'metal', valence: 3, elementNumber: 26 },
  { id: 'Zn', label: 'Zn (Zinc)', formula: 'Zn', state: 's', kind: 'metal', valence: 2, elementNumber: 30 },
  { id: 'Cu', label: 'Cu (Copper)', formula: 'Cu', state: 's', kind: 'noble-metal', valence: 2, elementNumber: 29 },
  { id: 'Au', label: 'Au (Gold)', formula: 'Au', state: 's', kind: 'noble-metal', valence: 3, elementNumber: 79 },
  { id: 'C', label: 'C (Carbon)', formula: 'C', state: 's', kind: 'nonmetal', valence: 4, elementNumber: 6 },
  { id: 'CH4', label: 'CH₄ (Methane)', formula: 'CH4', state: 'g', kind: 'nonmetal', elementNumber: 6 },
  { id: 'He', label: 'He (Helium)', formula: 'He', state: 'g', kind: 'noble-gas', elementNumber: 2 },
];

export const COMBINATION_REACTANTS_B: CombinationPreset[] = [
  { id: 'O2', label: 'O₂ (Oxygen)', formula: 'O2', state: 'g', kind: 'chalcogen', valence: 2, elementNumber: 8 },
  { id: 'Cl2', label: 'Cl₂ (Chlorine)', formula: 'Cl2', state: 'g', kind: 'halogen', valence: 1, elementNumber: 17 },
  { id: 'F2', label: 'F₂ (Fluorine)', formula: 'F2', state: 'g', kind: 'halogen', valence: 1, elementNumber: 9 },
  { id: 'S', label: 'S (Sulfur)', formula: 'S', state: 's', kind: 'chalcogen', valence: 2, elementNumber: 16 },
  { id: 'H2O', label: 'H₂O (Water)', formula: 'H2O', state: 'l', kind: 'water', elementNumber: 8 },
  { id: 'HCl', label: 'HCl (Acid)', formula: 'HCl', state: 'aq', kind: 'acid', elementNumber: 17 },
  { id: 'N2', label: 'N₂ (Nitrogen)', formula: 'N2', state: 'g', kind: 'nonmetal', valence: 3, elementNumber: 7 },
];

export const PRESET_REACTIONS: ReactionDefinition[] = [
  {
    id: 'water-synthesis',
    title: 'Hydrogen Combustion',
    category: 'Synthesis',
    outcomeKind: 'vigorous-exothermic',
    deltaHKJ: -571.6,
    minTempK: 298,
    summary: 'Highly exothermic synthesis forming liquid water once ignited.',
    reactants: [
      { formula: 'H2', coefficient: 2, state: 'g', name: 'Hydrogen' },
      { formula: 'O2', coefficient: 1, state: 'g', name: 'Oxygen' },
    ],
    products: [{ formula: 'H2O', coefficient: 2, state: 'l', name: 'Water' }],
    defaultMoles: [3.0, 1.0],
  },
  {
    id: 'methane-combustion',
    title: 'Methane Combustion',
    category: 'Combustion',
    outcomeKind: 'vigorous-exothermic',
    deltaHKJ: -802.3,
    minTempK: 298,
    summary: 'Complete hydrocarbon oxidation releasing CO₂ and water vapor.',
    reactants: [
      { formula: 'CH4', coefficient: 1, state: 'g', name: 'Methane' },
      { formula: 'O2', coefficient: 2, state: 'g', name: 'Oxygen' },
    ],
    products: [
      { formula: 'CO2', coefficient: 1, state: 'g', name: 'Carbon dioxide' },
      { formula: 'H2O', coefficient: 2, state: 'g', name: 'Water vapor' },
    ],
    defaultMoles: [1.5, 2.0],
  },
  {
    id: 'haber-ammonia',
    title: 'Haber–Bosch Synthesis',
    category: 'Synthesis',
    outcomeKind: 'activation-required',
    deltaHKJ: -92.4,
    minTempK: 673,
    summary: 'Catalytic high-pressure nitrogen fixation producing ammonia gas.',
    reactants: [
      { formula: 'N2', coefficient: 1, state: 'g', name: 'Nitrogen' },
      { formula: 'H2', coefficient: 3, state: 'g', name: 'Hydrogen' },
    ],
    products: [{ formula: 'NH3', coefficient: 2, state: 'g', name: 'Ammonia' }],
    defaultMoles: [1.0, 2.4],
  },
  {
    id: 'acid-base',
    title: 'Acid–Base Neutralization',
    category: 'Acid–Base',
    outcomeKind: 'exothermic',
    deltaHKJ: -57.3,
    minTempK: 273,
    summary: 'Strong acid and strong base neutralize rapidly into aqueous salt and water.',
    reactants: [
      { formula: 'HCl', coefficient: 1, state: 'aq', name: 'Hydrochloric acid' },
      { formula: 'NaOH', coefficient: 1, state: 'aq', name: 'Sodium hydroxide' },
    ],
    products: [
      { formula: 'NaCl', coefficient: 1, state: 'aq', name: 'Sodium chloride' },
      { formula: 'H2O', coefficient: 1, state: 'l', name: 'Water' },
    ],
    defaultMoles: [1.2, 1.0],
  },
  {
    id: 'thermite-redox',
    title: 'Thermite Reduction',
    category: 'Redox',
    outcomeKind: 'vigorous-exothermic',
    deltaHKJ: -851.5,
    minTempK: 900,
    summary: 'Aluminothermic reduction yielding molten iron and refractory alumina.',
    reactants: [
      { formula: 'Fe2O3', coefficient: 1, state: 's', name: 'Iron(III) oxide' },
      { formula: 'Al', coefficient: 2, state: 's', name: 'Aluminum' },
    ],
    products: [
      { formula: 'Fe', coefficient: 2, state: 's', name: 'Iron' },
      { formula: 'Al2O3', coefficient: 1, state: 's', name: 'Aluminum oxide' },
    ],
    defaultMoles: [1.0, 2.5],
  },
  {
    id: 'precipitation-agcl',
    title: 'Silver Chloride Precipitation',
    category: 'Precipitation',
    outcomeKind: 'exothermic',
    deltaHKJ: -65.5,
    minTempK: 273,
    summary: 'Double replacement forming an insoluble white AgCl precipitate.',
    reactants: [
      { formula: 'AgNO3', coefficient: 1, state: 'aq', name: 'Silver nitrate' },
      { formula: 'NaCl', coefficient: 1, state: 'aq', name: 'Sodium chloride' },
    ],
    products: [
      { formula: 'AgCl', coefficient: 1, state: 's', name: 'Silver chloride ↓' },
      { formula: 'NaNO3', coefficient: 1, state: 'aq', name: 'Sodium nitrate' },
    ],
    defaultMoles: [0.5, 0.8],
  },
  {
    id: 'limestone-decomposition',
    title: 'Thermal Calcination',
    category: 'Decomposition',
    outcomeKind: 'endothermic',
    deltaHKJ: 178.3,
    minTempK: 1100,
    summary: 'Endothermic decomposition of calcium carbonate into quicklime and CO₂.',
    reactants: [{ formula: 'CaCO3', coefficient: 1, state: 's', name: 'Calcium carbonate' }],
    products: [
      { formula: 'CaO', coefficient: 1, state: 's', name: 'Calcium oxide' },
      { formula: 'CO2', coefficient: 1, state: 'g', name: 'Carbon dioxide' },
    ],
    defaultMoles: [2.0],
  },
];

function gcdBigInt(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x === 0n ? 1n : x;
}

function lcmBigInt(a: bigint, b: bigint): bigint {
  if (a === 0n || b === 0n) return 0n;
  const g = gcdBigInt(a, b);
  return (a < 0n ? -a : a) / g * (b < 0n ? -b : b);
}

interface Fraction {
  num: bigint;
  den: bigint;
}

function makeFrac(num: bigint, den = 1n): Fraction {
  if (den === 0n) throw new Error('Division by zero');
  if (num === 0n) return { num: 0n, den: 1n };
  const sign = den < 0n ? -1n : 1n;
  const n = num * sign;
  const d = den * sign;
  const g = gcdBigInt(n, d);
  return { num: n / g, den: d / g };
}

function subFrac(a: Fraction, b: Fraction): Fraction {
  return makeFrac(a.num * b.den - b.num * a.den, a.den * b.den);
}

function mulFrac(a: Fraction, b: Fraction): Fraction {
  return makeFrac(a.num * b.num, a.den * b.den);
}

function divFrac(a: Fraction, b: Fraction): Fraction {
  return makeFrac(a.num * b.den, a.den * b.num);
}

function stripLeadingCoeff(raw: string): { formula: string; parsedCoeff: number | null } {
  const trimmed = raw.trim();
  const match = trimmed.match(/^(\d+)\s*([A-Za-z([].*)$/);
  if (!match) return { formula: trimmed, parsedCoeff: null };
  return { formula: match[2], parsedCoeff: Number(match[1]) };
}

function stripPhysicalStateTag(raw: string): {
  formula: string;
  explicitState: 's' | 'l' | 'g' | 'aq' | null;
} {
  const trimmed = raw.trim();
  const match = trimmed.match(/^(.+?)\s*\((aq|s|l|g)\)$/);
  if (!match) {
    return { formula: trimmed, explicitState: null };
  }
  return {
    formula: match[1].trim(),
    explicitState: match[2] as 's' | 'l' | 'g' | 'aq',
  };
}

export type BalanceOutcome =
  | {
      ok: true;
      reactants: ReactionSpeciesSpec[];
      products: ReactionSpeciesSpec[];
      equationText: string;
    }
  | {
      ok: false;
      error: string;
    };

/**
 * Balances any chemical equation string ("C3H8 + O2 -> CO2 + H2O") using exact
 * rational Gaussian elimination (RREF null-space solver).
 */
export function balanceChemicalEquation(equationInput: string): BalanceOutcome {
  const cleaned = equationInput
    .trim()
    .replace(/→|=>|==|=/g, '->');

  if (!cleaned) {
    return { ok: false, error: 'Enter a chemical equation using "->" between reactants and products.' };
  }

  const sides = cleaned.split('->');
  if (sides.length !== 2) {
    return { ok: false, error: 'Equation must have one "->" or "=" separator.' };
  }

  const rawReactants = sides[0]
    .split('+')
    .map((s) => s.trim())
    .filter(Boolean);
  const rawProducts = sides[1]
    .split('+')
    .map((s) => s.trim())
    .filter(Boolean);

  if (rawReactants.length === 0 || rawProducts.length === 0) {
    return { ok: false, error: 'Provide at least one reactant and one product.' };
  }

  const allTokens = [
    ...rawReactants.map((r) => {
      const { formula: withoutCoeff } = stripLeadingCoeff(r);
      const { formula, explicitState } = stripPhysicalStateTag(withoutCoeff);
      return { raw: formula, explicitState, side: 'reactant' as const };
    }),
    ...rawProducts.map((p) => {
      const { formula: withoutCoeff } = stripLeadingCoeff(p);
      const { formula, explicitState } = stripPhysicalStateTag(withoutCoeff);
      return { raw: formula, explicitState, side: 'product' as const };
    }),
  ];

  const parsedSpecies: {
    formula: string;
    explicitState: 's' | 'l' | 'g' | 'aq' | null;
    side: 'reactant' | 'product';
    counts: Map<string, number>;
  }[] = [];
  const seenSideFormulas = {
    reactant: new Set<string>(),
    product: new Set<string>(),
  };
  const elementOrder: string[] = [];
  const seenElements = new Set<string>();

  for (const token of allTokens) {
    const res = calculateMolarMass(token.raw);
    if (!res.ok) {
      return {
        ok: false,
        error: res.error ?? `Invalid chemical formula "${token.raw}".`,
      };
    }
    if (seenSideFormulas[token.side].has(res.rawFormula)) {
      return {
        ok: false,
        error: `Duplicate formula "${formatFormulaWithSubscripts(res.rawFormula)}" on the ${token.side} side — combine identical species before balancing.`,
      };
    }
    seenSideFormulas[token.side].add(res.rawFormula);

    const counts = new Map<string, number>();
    for (const row of res.composition) {
      counts.set(row.element.symbol, row.count);
      if (!seenElements.has(row.element.symbol)) {
        seenElements.add(row.element.symbol);
        elementOrder.push(row.element.symbol);
      }
    }
    parsedSpecies.push({
      formula: res.rawFormula,
      explicitState: token.explicitState,
      side: token.side,
      counts,
    });
  }

  const numRows = elementOrder.length;
  const numCols = parsedSpecies.length;

  // Build exact rational matrix A (rows = elements, cols = species; reactants +, products -)
  const matrix: Fraction[][] = elementOrder.map((sym) =>
    parsedSpecies.map((sp) => {
      const count = sp.counts.get(sym) ?? 0;
      const signed = sp.side === 'reactant' ? count : -count;
      return makeFrac(BigInt(signed), 1n);
    })
  );

  // RREF via exact rational Gaussian elimination
  const pivotCols: number[] = [];
  let pivotRow = 0;
  for (let col = 0; col < numCols && pivotRow < numRows; col++) {
    let bestRow = -1;
    for (let r = pivotRow; r < numRows; r++) {
      if (matrix[r][col].num !== 0n) {
        bestRow = r;
        break;
      }
    }
    if (bestRow === -1) continue;

    if (bestRow !== pivotRow) {
      const tmp = matrix[pivotRow];
      matrix[pivotRow] = matrix[bestRow];
      matrix[bestRow] = tmp;
    }

    const pivotVal = matrix[pivotRow][col];
    for (let c = col; c < numCols; c++) {
      matrix[pivotRow][c] = divFrac(matrix[pivotRow][c], pivotVal);
    }

    for (let r = 0; r < numRows; r++) {
      if (r === pivotRow || matrix[r][col].num === 0n) continue;
      const factor = matrix[r][col];
      for (let c = col; c < numCols; c++) {
        matrix[r][c] = subFrac(matrix[r][c], mulFrac(factor, matrix[pivotRow][c]));
      }
    }

    pivotCols.push(col);
    pivotRow += 1;
  }

  const pivotSet = new Set(pivotCols);
  const freeCols = Array.from({ length: numCols }, (_, i) => i).filter(
    (c) => !pivotSet.has(c)
  );

  if (freeCols.length === 0) {
    return {
      ok: false,
      error: 'No non-zero stoichiometric solution exists for these formulas.',
    };
  }
  if (freeCols.length > 1) {
    return {
      ok: false,
      error: 'Underdetermined system — multiple independent reactions are needed to balance.',
    };
  }

  const freeCol = freeCols[0];
  const coeffsFrac: Fraction[] = Array.from({ length: numCols }, () => makeFrac(0n));
  coeffsFrac[freeCol] = makeFrac(1n);

  pivotCols.forEach((pCol, rIdx) => {
    coeffsFrac[pCol] = makeFrac(-matrix[rIdx][freeCol].num, matrix[rIdx][freeCol].den);
  });

  // Scale by LCM of denominators to get whole integers
  let commonDen = 1n;
  for (const f of coeffsFrac) {
    commonDen = lcmBigInt(commonDen, f.den);
  }
  const intCoeffs = coeffsFrac.map((f) => Number((f.num * commonDen) / f.den));

  if (intCoeffs.some((c) => !Number.isFinite(c) || c <= 0)) {
    return {
      ok: false,
      error: 'Cannot balance with positive coefficients — check reactants and products.',
    };
  }

  const reactants: ReactionSpeciesSpec[] = [];
  const products: ReactionSpeciesSpec[] = [];

  parsedSpecies.forEach((sp, idx) => {
    const spec: ReactionSpeciesSpec = {
      formula: sp.formula,
      coefficient: intCoeffs[idx],
      state: sp.explicitState ?? inferDefaultState(sp.formula),
    };
    if (sp.side === 'reactant') {
      reactants.push(spec);
    } else {
      products.push(spec);
    }
  });

  return {
    ok: true,
    reactants,
    products,
    equationText: formatReactionEquation(reactants, products),
  };
}

function inferDefaultState(formula: string): 's' | 'l' | 'g' | 'aq' {
  if (['H2O', 'CCl4', 'CS2', 'Br2'].includes(formula)) return 'l';
  if (
    [
      'H2', 'O2', 'N2', 'F2', 'Cl2', 'CO2', 'CO', 'NH3',
      'CH4', 'C2H6', 'C3H8', 'SO2', 'H2S', 'NO', 'NO2',
      'HF', 'CF4', 'HBr', 'HI', 'O3', 'N2O',
    ].includes(formula)
  ) {
    return 'g';
  }
  if (['HCl', 'HNO3', 'H2SO4', 'NaOH', 'KOH', 'AgNO3', 'NaNO3'].includes(formula)) {
    return 'aq';
  }
  return 's';
}

export function formatReactionEquation(
  reactants: ReactionSpeciesSpec[],
  products: ReactionSpeciesSpec[]
): string {
  const fmt = (list: ReactionSpeciesSpec[]) =>
    list
      .map(
        (s) =>
          `${s.coefficient > 1 ? `${s.coefficient} ` : ''}${formatFormulaWithSubscripts(s.formula)}`
      )
      .join(' + ');
  return `${fmt(reactants)} → ${fmt(products)}`;
}

function gcdNum(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1;
}

function makeBinaryFormula(symA: string, valA: number, symB: string, valB: number): string {
  const g = gcdNum(valA, valB);
  const subA = valB / g;
  const subB = valA / g;
  return `${symA}${subA > 1 ? subA : ''}${symB}${subB > 1 ? subB : ''}`;
}

const ACID_METAL_ENTHALPY_KJ: Record<string, number> = {
  Na: -480.2,
  Mg: -466.8,
  Al: -1076.8,
  Fe: -89.1,
  Zn: -153.9,
};

const BINARY_SYNTHESIS_ENTHALPY_KJ: Record<string, number> = {
  'H2-Cl2': -184.6,
  'H2-F2': -546.6,
  'H2-S': -20.6,
  'Na-O2': -828.4,
  'Na-Cl2': -822.3,
  'Na-F2': -1153.3,
  'Na-S': -364.8,
  'Mg-O2': -1203.2,
  'Mg-Cl2': -641.3,
  'Mg-F2': -1124.2,
  'Mg-S': -346.0,
  'Al-O2': -3351.4,
  'Al-Cl2': -1408.4,
  'Al-F2': -3020.8,
  'Al-S': -724.0,
  'Fe-O2': -1648.4,
  'Fe-Cl2': -799.0,
  'Fe-F2': -2084.0,
  'Fe-S': -100.0,
  'Zn-O2': -701.0,
  'Zn-Cl2': -415.1,
  'Zn-F2': -764.4,
  'Zn-S': -206.0,
  'Cu-O2': -314.6,
  'Cu-Cl2': -220.1,
  'Cu-F2': -542.7,
  'Cu-S': -53.1,
  'Au-Cl2': -235.2,
  'Au-F2': -727.2,
  'C-F2': -933.6,
};

/**
 * Predicts the chemical reaction outcome when mixing two reactants from the
 * Pairwise Combination Tester (supporting synthesis, combustion, acid-metal,
 * alkali-water, and non-reactive inert/noble pairs).
 */
export function predictPairwiseReaction(
  reactantAId: string,
  reactantBId: string
): ReactionDefinition {
  const a =
    COMBINATION_REACTANTS_A.find((r) => r.id === reactantAId) ??
    COMBINATION_REACTANTS_A[0];
  const b =
    COMBINATION_REACTANTS_B.find((r) => r.id === reactantBId) ??
    COMBINATION_REACTANTS_B[0];

  // 1. Noble gas inertness
  if (a.kind === 'noble-gas') {
    return {
      id: `pair-${a.id}-${b.id}`,
      title: `${a.formula} + ${b.formula}`,
      category: 'Synthesis',
      outcomeKind: 'no-reaction',
      deltaHKJ: 0,
      minTempK: 298,
      summary: `${a.formula} has a closed 1s² valence shell and resists chemical reaction with ${formatFormulaWithSubscripts(b.formula)}.`,
      reactants: [
        { formula: a.formula, coefficient: 1, state: a.state },
        { formula: b.formula, coefficient: 1, state: b.state },
      ],
      products: [],
      defaultMoles: [1, 1],
    };
  }

  // 2. Noble metals (Au unreactive with O2, S, H2O, HCl, N2; Cu unreactive with H2O, HCl, N2)
  if (
    a.id === 'Au' &&
    b.id !== 'F2' &&
    b.id !== 'Cl2'
  ) {
    return {
      id: `pair-${a.id}-${b.id}`,
      title: `Gold + ${formatFormulaWithSubscripts(b.formula)}`,
      category: 'Redox',
      outcomeKind: 'no-reaction',
      deltaHKJ: 0,
      minTempK: 298,
      summary: `Gold sits below hydrogen in the activity series and resists oxidation by ${formatFormulaWithSubscripts(b.formula)} alone.`,
      reactants: [
        { formula: a.formula, coefficient: 1, state: a.state },
        { formula: b.formula, coefficient: 1, state: b.state },
      ],
      products: [],
      defaultMoles: [1, 1],
    };
  }

  if (a.id === 'Cu' && (b.id === 'H2O' || b.id === 'HCl' || b.id === 'N2')) {
    return {
      id: `pair-Cu-${b.id}`,
      title: `Copper + ${formatFormulaWithSubscripts(b.formula)}`,
      category: 'Single Displacement',
      outcomeKind: 'no-reaction',
      deltaHKJ: 0,
      minTempK: 298,
      summary: `Copper has a positive reduction potential (+0.34 V) and cannot displace H₂ or react directly with ${formatFormulaWithSubscripts(b.formula)}.`,
      reactants: [
        { formula: a.formula, coefficient: 1, state: a.state },
        { formula: b.formula, coefficient: 1, state: b.state },
      ],
      products: [],
      defaultMoles: [1, 1],
    };
  }

  // 3. Methane combustion vs halogenation vs unreactive pairs
  if (a.id === 'CH4') {
    if (b.id === 'O2') {
      return PRESET_REACTIONS.find((r) => r.id === 'methane-combustion')!;
    }
    if (b.id === 'Cl2' || b.id === 'F2') {
      const hal = b.id === 'Cl2' ? 'Cl' : 'F';
      const balanced = balanceChemicalEquation(`CH4 + ${b.formula} -> C${hal}4 + H${hal}`);
      if (balanced.ok) {
        const products: ReactionSpeciesSpec[] = balanced.products.map((p) =>
          p.formula === 'HCl'
            ? { ...p, state: 'g' }
            : p.formula === 'CCl4'
              ? { ...p, state: 'l' }
              : p
        );
        return {
          id: `pair-CH4-${b.id}`,
          title: `Methane + ${formatFormulaWithSubscripts(b.formula)}`,
          category: 'Redox',
          outcomeKind: 'vigorous-exothermic',
          deltaHKJ: b.id === 'F2' ? -1951.9 : -429.8,
          minTempK: 298,
          summary: `Free-radical halogenation substitutes all hydrogens to form C${hal}₄ and H${hal}.`,
          reactants: balanced.reactants,
          products,
          defaultMoles: [1, 4],
        };
      }
    }
    return {
      id: `pair-CH4-${b.id}`,
      title: `Methane + ${formatFormulaWithSubscripts(b.formula)}`,
      category: 'Synthesis',
      outcomeKind: 'no-reaction',
      deltaHKJ: 0,
      minTempK: 298,
      summary: `Saturated nonpolar CH₄ bonds do not react spontaneously with ${formatFormulaWithSubscripts(b.formula)} under standard conditions.`,
      reactants: [
        { formula: 'CH4', coefficient: 1, state: 'g' },
        { formula: b.formula, coefficient: 1, state: b.state },
      ],
      products: [],
      defaultMoles: [1, 1],
    };
  }

  // 4. Water reaction (Na vigorous, Mg slow hot steam, others passivated/inert at 298K)
  if (b.id === 'H2O') {
    if (a.id === 'Na') {
      const bal = balanceChemicalEquation('Na + H2O -> NaOH + H2');
      if (bal.ok) {
        return {
          id: 'pair-Na-H2O',
          title: 'Sodium + Water',
          category: 'Single Displacement',
          outcomeKind: 'vigorous-exothermic',
          deltaHKJ: -368.6,
          minTempK: 273,
          summary: 'Alkali metal reacts violently with water, liberating H₂ gas and alkaline NaOH.',
          reactants: bal.reactants,
          products: bal.products,
          defaultMoles: [2, 2],
        };
      }
    }
    if (a.id === 'Mg') {
      const bal = balanceChemicalEquation('Mg + H2O -> Mg(OH)2 + H2');
      if (bal.ok) {
        return {
          id: 'pair-Mg-H2O',
          title: 'Magnesium + Water',
          category: 'Single Displacement',
          outcomeKind: 'activation-required',
          deltaHKJ: -352.9,
          minTempK: 373,
          summary: 'Passivated at room temperature; reacts readily with hot water or steam to evolve H₂.',
          reactants: bal.reactants,
          products: bal.products,
          defaultMoles: [1, 2],
        };
      }
    }
    return {
      id: `pair-${a.id}-H2O`,
      title: `${a.formula} + H₂O`,
      category: 'Single Displacement',
      outcomeKind: 'no-reaction',
      deltaHKJ: 0,
      minTempK: 298,
      summary: `${formatFormulaWithSubscripts(a.formula)} forms a passivating oxide or sits too low in reactivity to split liquid water at 298 K.`,
      reactants: [
        { formula: a.formula, coefficient: 1, state: a.state },
        { formula: 'H2O', coefficient: 1, state: 'l' },
      ],
      products: [],
      defaultMoles: [1, 1],
    };
  }

  // 5. Acid (HCl) + Active Metals (Na, Mg, Al, Fe -> Fe2+, Zn)
  if (b.id === 'HCl') {
    if (a.kind === 'alkali' || a.kind === 'alkaline' || a.kind === 'metal') {
      // Dilute non-oxidizing HCl oxidizes Fe to Fe(II) rather than Fe(III)
      const val = a.id === 'Fe' ? 2 : (a.valence ?? 2);
      const salt = makeBinaryFormula(a.formula, val, 'Cl', 1);
      const bal = balanceChemicalEquation(`${a.formula} + HCl -> ${salt} + H2`);
      if (bal.ok) {
        const products: ReactionSpeciesSpec[] = bal.products.map((p) =>
          p.formula === salt ? { ...p, state: 'aq' } : p
        );
        return {
          id: `pair-${a.id}-HCl`,
          title: `${a.formula} + Hydrochloric Acid`,
          category: 'Single Displacement',
          outcomeKind: a.kind === 'alkali' ? 'vigorous-exothermic' : 'exothermic',
          deltaHKJ: ACID_METAL_ENTHALPY_KJ[a.id] ?? -240 * (val / 2),
          minTempK: 273,
          summary: `Active metal displaces H⁺ from aqueous acid, yielding ${formatFormulaWithSubscripts(salt)} and hydrogen gas.`,
          reactants: bal.reactants,
          products,
          defaultMoles: [bal.reactants[0].coefficient, bal.reactants[1].coefficient],
        };
      }
    }
    return {
      id: `pair-${a.id}-HCl`,
      title: `${formatFormulaWithSubscripts(a.formula)} + HCl`,
      category: 'Single Displacement',
      outcomeKind: 'no-reaction',
      deltaHKJ: 0,
      minTempK: 298,
      summary: `Nonmetals and noble metals do not displace H₂ gas from dilute hydrochloric acid.`,
      reactants: [
        { formula: a.formula, coefficient: 1, state: a.state },
        { formula: 'HCl', coefficient: 1, state: 'aq' },
      ],
      products: [],
      defaultMoles: [1, 1],
    };
  }

  // 6. N2 reactions (only H2 -> NH3 and Mg -> Mg3N2, others sluggish/no ambient reaction)
  if (b.id === 'N2') {
    if (a.id === 'H2') return PRESET_REACTIONS.find((r) => r.id === 'haber-ammonia')!;
    if (a.id === 'Mg') {
      const bal = balanceChemicalEquation('Mg + N2 -> Mg3N2');
      if (bal.ok) {
        return {
          id: 'pair-Mg-N2',
          title: 'Magnesium + Nitrogen',
          category: 'Synthesis',
          outcomeKind: 'activation-required',
          deltaHKJ: -461.1,
          minTempK: 750,
          summary: 'Burning magnesium fixes atmospheric dinitrogen into magnesium nitride at high temperature.',
          reactants: bal.reactants,
          products: bal.products,
          defaultMoles: [3, 1],
        };
      }
    }
    return {
      id: `pair-${a.id}-N2`,
      title: `${formatFormulaWithSubscripts(a.formula)} + N₂`,
      category: 'Synthesis',
      outcomeKind: 'no-reaction',
      deltaHKJ: 0,
      minTempK: 298,
      summary: 'Strong N≡N triple bond (945 kJ/mol) prevents spontaneous binary reaction under these conditions.',
      reactants: [
        { formula: a.formula, coefficient: 1, state: a.state },
        { formula: 'N2', coefficient: 1, state: 'g' },
      ],
      products: [],
      defaultMoles: [1, 1],
    };
  }

  // 7. Binary synthesis with O2, Cl2, F2, or S
  if (a.id === 'H2' && b.id === 'O2') {
    return PRESET_REACTIONS.find((r) => r.id === 'water-synthesis')!;
  }
  if (a.id === 'C' && b.id === 'O2') {
    return {
      id: 'pair-C-O2',
      title: 'Carbon Combustion',
      category: 'Combustion',
      outcomeKind: 'exothermic',
      deltaHKJ: -393.5,
      minTempK: 650,
      summary: 'Complete oxidation of carbon releases CO₂ gas and substantial heat.',
      reactants: [
        { formula: 'C', coefficient: 1, state: 's' },
        { formula: 'O2', coefficient: 1, state: 'g' },
      ],
      products: [{ formula: 'CO2', coefficient: 1, state: 'g' }],
      defaultMoles: [1, 1],
    };
  }
  if (a.id === 'C' && b.id === 'Cl2') {
    return {
      id: 'pair-C-Cl2',
      title: 'Carbon + Chlorine',
      category: 'Synthesis',
      outcomeKind: 'no-reaction',
      deltaHKJ: 0,
      minTempK: 298,
      summary: 'Elemental carbon does not react directly with Cl₂; CCl₄ is synthesized indirectly via CS₂ or CH₄ chlorination.',
      reactants: [
        { formula: 'C', coefficient: 1, state: 's' },
        { formula: 'Cl2', coefficient: 1, state: 'g' },
      ],
      products: [],
      defaultMoles: [1, 1],
    };
  }
  if (a.id === 'C' && b.id === 'S') {
    return {
      id: 'pair-C-S',
      title: 'Carbon Disulfide Synthesis',
      category: 'Synthesis',
      outcomeKind: 'endothermic',
      deltaHKJ: 89.7,
      minTempK: 1050,
      summary: 'Endothermic high-temperature synthesis forming volatile CS₂.',
      reactants: [
        { formula: 'C', coefficient: 1, state: 's' },
        { formula: 'S', coefficient: 2, state: 's' },
      ],
      products: [{ formula: 'CS2', coefficient: 1, state: 'l' }],
      defaultMoles: [1, 2],
    };
  }

  // Direct thermal synthesis of iron and sulfur yields iron(II) sulfide (FeS)
  if (a.id === 'Fe' && b.id === 'S') {
    return {
      id: 'pair-Fe-S',
      title: 'Fe + S Synthesis',
      category: 'Synthesis',
      outcomeKind: 'activation-required',
      deltaHKJ: -100.0,
      minTempK: 550,
      summary: 'Heating iron and sulfur yields iron(II) sulfide (FeS), as Fe₂S₃ is thermally unstable.',
      reactants: [
        { formula: 'Fe', coefficient: 1, state: 's' },
        { formula: 'S', coefficient: 1, state: 's' },
      ],
      products: [{ formula: 'FeS', coefficient: 1, state: 's' }],
      defaultMoles: [1, 1],
    };
  }

  const cationSym = a.id === 'H2' ? 'H' : a.formula;
  const cationVal = a.valence ?? 2;
  const anionSym = b.id === 'O2' ? 'O' : b.id === 'Cl2' ? 'Cl' : b.id === 'F2' ? 'F' : 'S';
  const anionVal = b.valence ?? 2;

  const productFormula = makeBinaryFormula(cationSym, cationVal, anionSym, anionVal);
  const balanced = balanceChemicalEquation(`${a.formula} + ${b.formula} -> ${productFormula}`);

  if (!balanced.ok) {
    return {
      id: `pair-${a.id}-${b.id}`,
      title: `${a.formula} + ${b.formula}`,
      category: 'Synthesis',
      outcomeKind: 'no-reaction',
      deltaHKJ: 0,
      minTempK: 298,
      summary: 'No stoichiometric combination predicted.',
      reactants: [
        { formula: a.formula, coefficient: 1, state: a.state },
        { formula: b.formula, coefficient: 1, state: b.state },
      ],
      products: [],
      defaultMoles: [1, 1],
    };
  }

  // Gas-phase H2 + Cl2 forms gaseous HCl(g) rather than aqueous HCl(aq)
  const products: ReactionSpeciesSpec[] = balanced.products.map((p) =>
    p.formula === 'HCl' ? { ...p, state: 'g' } : p
  );

  const isVigorous =
    a.kind === 'alkali' ||
    (b.id === 'F2' && a.id !== 'Au') ||
    (a.id === 'H2' && b.id === 'Cl2');
  const needsHeat =
    a.id === 'Fe' ||
    a.id === 'Cu' ||
    a.id === 'Au' ||
    b.id === 'S' ||
    a.id === 'C';
  const enthalpy =
    BINARY_SYNTHESIS_ENTHALPY_KJ[`${a.id}-${b.id}`] ??
    (isVigorous ? -620 : needsHeat ? -380 : -490);

  return {
    id: `pair-${a.id}-${b.id}`,
    title: `${formatFormulaWithSubscripts(a.formula)} + ${formatFormulaWithSubscripts(b.formula)} Synthesis`,
    category: 'Synthesis',
    outcomeKind: isVigorous
      ? 'vigorous-exothermic'
      : needsHeat
        ? 'activation-required'
        : 'exothermic',
    deltaHKJ: enthalpy,
    minTempK: needsHeat ? 550 : 298,
    summary: isVigorous
      ? `Rapid exothermic electron transfer yields ${formatFormulaWithSubscripts(productFormula)}.`
      : needsHeat
        ? `Requires ignition or heating to overcome activation barrier and form ${formatFormulaWithSubscripts(productFormula)}.`
        : `Direct synthesis forms binary ${formatFormulaWithSubscripts(productFormula)}.`,
    reactants: balanced.reactants,
    products,
    defaultMoles: balanced.reactants.map((r) => r.coefficient),
  };
}

const ELEMENTS_BY_SYMBOL = new Map(ELEMENTS.map((el) => [el.symbol, el]));

export function computeStoichiometryOutcome(
  reaction: ReactionDefinition,
  reactantMoles: number[],
  ambientTempK: number,
  yieldPercent = 100
): StoichiometryOutcome {
  const safeYield = Math.max(0, Math.min(100, yieldPercent)) / 100;
  const noProducts = reaction.products.length === 0 || reaction.outcomeKind === 'no-reaction';
  const tempReady = ambientTempK >= reaction.minTempK || reaction.outcomeKind === 'no-reaction';

  const sanitizedMoles = reaction.reactants.map((_, idx) => {
    const val = reactantMoles[idx] ?? 0;
    return Number.isFinite(val) && val > 0 ? val : 0;
  });

  // Compute maximum reaction extent ξ = min_i (n_i / ν_i)
  let rawExtent = 0;
  let limitingIndices: number[] = [];

  if (!noProducts && reaction.reactants.length > 0) {
    const extents = reaction.reactants.map(
      (r, idx) => sanitizedMoles[idx] / Math.max(1, r.coefficient)
    );
    rawExtent = Math.min(...extents);
    if (rawExtent > 0) {
      limitingIndices = extents
        .map((ext, idx) => ({ ext, idx }))
        .filter((item) => Math.abs(item.ext - rawExtent) <= 1e-6 * Math.max(1, rawExtent))
        .map((item) => item.idx);
    } else {
      limitingIndices = extents
        .map((ext, idx) => ({ ext, idx }))
        .filter((item) => item.ext <= 0)
        .map((item) => item.idx);
    }
  }

  const effectiveExtent = tempReady && !noProducts ? rawExtent : 0;
  const isStoichiometricMatch =
    !noProducts &&
    rawExtent > 0 &&
    limitingIndices.length === reaction.reactants.length;

  const reactantResults: StoichiometrySpeciesResult[] = reaction.reactants.map((spec, idx) => {
    const parsed = calculateMolarMass(spec.formula);
    const molarMass = parsed.ok ? parsed.molarMass : 0;
    const primaryElement = parsed.ok
      ? ELEMENTS_BY_SYMBOL.get(parsed.composition[0]?.element.symbol ?? '') ?? null
      : null;

    const initialMoles = sanitizedMoles[idx];
    const consumedMoles = effectiveExtent * spec.coefficient;
    const remainingMoles = Math.max(0, initialMoles - consumedMoles);

    return {
      formula: spec.formula,
      formattedFormula: formatFormulaWithSubscripts(spec.formula),
      name: spec.name ?? formatFormulaWithSubscripts(spec.formula),
      coefficient: spec.coefficient,
      state: spec.state,
      molarMass,
      initialMoles,
      initialGrams: initialMoles * molarMass,
      consumedMoles,
      remainingMoles,
      remainingGrams: remainingMoles * molarMass,
      producedMoles: 0,
      producedGrams: 0,
      isLimiting: !noProducts && limitingIndices.includes(idx),
      primaryElement,
    };
  });

  const productResults: StoichiometrySpeciesResult[] = reaction.products.map((spec) => {
    const parsed = calculateMolarMass(spec.formula);
    const molarMass = parsed.ok ? parsed.molarMass : 0;
    const primaryElement = parsed.ok
      ? ELEMENTS_BY_SYMBOL.get(parsed.composition[0]?.element.symbol ?? '') ?? null
      : null;

    const producedMoles = effectiveExtent * spec.coefficient * safeYield;
    return {
      formula: spec.formula,
      formattedFormula: formatFormulaWithSubscripts(spec.formula),
      name: spec.name ?? formatFormulaWithSubscripts(spec.formula),
      coefficient: spec.coefficient,
      state: spec.state,
      molarMass,
      initialMoles: 0,
      initialGrams: 0,
      consumedMoles: 0,
      remainingMoles: 0,
      remainingGrams: 0,
      producedMoles,
      producedGrams: producedMoles * molarMass,
      isLimiting: false,
      primaryElement,
    };
  });

  const heatReleasedKJ =
    !noProducts && reaction.deltaHKJ !== null && effectiveExtent > 0
      ? Number((reaction.deltaHKJ * effectiveExtent).toFixed(1))
      : null;

  let outcomeLabel = 'No Reaction';
  let thermalStatus: StoichiometryOutcome['thermalStatus'] = 'No Reaction';

  if (noProducts) {
    outcomeLabel = 'No Reaction Predicted';
    thermalStatus = 'No Reaction';
  } else if (rawExtent <= 0) {
    outcomeLabel = 'Awaiting Reactant Input';
    thermalStatus = 'No Reaction';
  } else if (!tempReady) {
    outcomeLabel = `Needs ≥ ${reaction.minTempK} K Activation`;
    thermalStatus =
      reaction.deltaHKJ === null
        ? 'Thermoneutral'
        : reaction.deltaHKJ < 0
          ? 'Exothermic'
          : 'Endothermic';
  } else {
    thermalStatus =
      reaction.deltaHKJ === null
        ? 'Thermoneutral'
        : reaction.deltaHKJ < 0
          ? 'Exothermic'
          : 'Endothermic';
    outcomeLabel =
      reaction.outcomeKind === 'vigorous-exothermic'
        ? 'Vigorous Exothermic Reaction'
        : thermalStatus === 'Endothermic'
          ? 'Endothermic Conversion'
          : 'Complete Reaction';
  }

  return {
    extentMoles: effectiveExtent,
    limitingIndices,
    isStoichiometricMatch,
    reactantResults,
    productResults,
    heatReleasedKJ,
    outcomeLabel,
    thermalStatus,
    tempReady,
  };
}
