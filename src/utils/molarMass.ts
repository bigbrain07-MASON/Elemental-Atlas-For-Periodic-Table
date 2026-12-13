import { ELEMENTS, type ChemicalElement } from '../data/elements';

export interface CompositionRow {
  element: ChemicalElement;
  count: number;
  subtotalMass: number;
  massPercent: number;
}

export interface MolarMassSuccess {
  ok: true;
  rawFormula: string;
  formattedFormula: string;
  molarMass: number;
  totalAtoms: number;
  composition: CompositionRow[];
}

export interface MolarMassFailure {
  ok: false;
  error: string | null;
}

export type MolarMassResult = MolarMassSuccess | MolarMassFailure;

export const FORMULA_PRESETS: { label: string; formula: string; name: string }[] = [
  { label: 'H₂O', formula: 'H2O', name: 'Water' },
  { label: 'CO₂', formula: 'CO2', name: 'Carbon dioxide' },
  { label: 'NaCl', formula: 'NaCl', name: 'Sodium chloride' },
  { label: 'C₆H₁₂O₆', formula: 'C6H12O6', name: 'Glucose' },
  { label: 'Ca(OH)₂', formula: 'Ca(OH)2', name: 'Calcium hydroxide' },
  { label: 'CuSO₄·5H₂O', formula: 'CuSO4·5H2O', name: 'Copper(II) sulfate pentahydrate' },
];

const ELEMENTS_BY_SYMBOL = new Map<string, ChemicalElement>(
  ELEMENTS.map((el) => [el.symbol, el])
);

const SUBSCRIPT_TO_ASCII: Record<string, string> = {
  '₀': '0',
  '₁': '1',
  '₂': '2',
  '₃': '3',
  '₄': '4',
  '₅': '5',
  '₆': '6',
  '₇': '7',
  '₈': '8',
  '₉': '9',
};

const ASCII_TO_SUBSCRIPT = ['₀', '₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈', '₉'] as const;

export function normalizeFormulaInput(input: string): string {
  return input
    .trim()
    .replace(/[₀₁₂₃₄₅₆₇₈₉]/g, (ch) => SUBSCRIPT_TO_ASCII[ch] ?? ch)
    .replace(/\s+/g, '');
}

export function formatFormulaWithSubscripts(rawFormula: string): string {
  const normalized = normalizeFormulaInput(rawFormula);
  if (!normalized) return '';

  const segments = normalized.split(/[·.*]/);
  return segments
    .map((seg) => {
      const leadMatch = seg.match(/^(\d+)(.*)$/);
      const prefix = leadMatch ? leadMatch[1] : '';
      const body = leadMatch ? leadMatch[2] : seg;
      const subscriptedBody = body.replace(
        /\d+/g,
        (digits) =>
          digits
            .split('')
            .map((d) => ASCII_TO_SUBSCRIPT[Number(d)] ?? d)
            .join('')
      );
      return `${prefix}${subscriptedBody}`;
    })
    .join('·');
}

interface ParseOutcome {
  counts: Map<string, number>;
  order: string[];
}

const MATCHING_OPEN: Record<string, string> = {
  ')': '(',
  ']': '[',
};

function parseSegment(segment: string): ParseOutcome | { error: string } {
  if (!segment) {
    return { error: 'Empty formula segment around dot separator.' };
  }

  let index = 0;
  let segmentMultiplier = 1;

  // Optional leading stoichiometric multiplier for the segment (e.g. 5H2O)
  const leadDigits = segment.match(/^\d+/);
  if (leadDigits) {
    segmentMultiplier = Number(leadDigits[0]);
    if (!Number.isFinite(segmentMultiplier) || segmentMultiplier <= 0) {
      return { error: 'Stoichiometric coefficient must be at least 1.' };
    }
    index = leadDigits[0].length;
    if (index >= segment.length) {
      return { error: 'Expected a chemical formula after leading number.' };
    }
  }

  const stack: { counts: Map<string, number>; order: string[]; opener: string | null }[] = [
    { counts: new Map(), order: [], opener: null },
  ];

  const readNumber = (): number | null | 'zero' => {
    const slice = segment.slice(index);
    const match = slice.match(/^\d+/);
    if (!match) return null;
    index += match[0].length;
    const value = Number(match[0]);
    if (!Number.isFinite(value) || value <= 0) {
      return 'zero';
    }
    return value;
  };

  while (index < segment.length) {
    const ch = segment[index];

    if (ch === '(' || ch === '[') {
      stack.push({ counts: new Map(), order: [], opener: ch });
      index += 1;
      continue;
    }

    if (ch === ')' || ch === ']') {
      if (stack.length <= 1) {
        return { error: 'Unbalanced parentheses or brackets.' };
      }
      const popped = stack.pop()!;
      if (popped.opener !== MATCHING_OPEN[ch]) {
        return { error: 'Mismatched parentheses or brackets.' };
      }
      if (popped.counts.size === 0) {
        return { error: 'Empty group inside parentheses.' };
      }
      index += 1;
      const mult = readNumber();
      if (mult === 'zero') {
        return { error: 'Subscript count must be at least 1.' };
      }
      const factor = mult ?? 1;
      const top = stack[stack.length - 1];
      for (const sym of popped.order) {
        const prev = top.counts.get(sym) ?? 0;
        if (prev === 0) top.order.push(sym);
        top.counts.set(sym, prev + (popped.counts.get(sym) ?? 0) * factor);
      }
      continue;
    }

    if (/[A-Z]/.test(ch)) {
      let symbol = ch;
      index += 1;
      while (index < segment.length && /[a-z]/.test(segment[index])) {
        symbol += segment[index];
        index += 1;
      }

      if (!ELEMENTS_BY_SYMBOL.has(symbol)) {
        return { error: `Unknown element symbol "${symbol}".` };
      }

      const count = readNumber();
      if (count === 'zero') {
        return { error: 'Subscript count must be at least 1.' };
      }
      const factor = count ?? 1;
      const top = stack[stack.length - 1];
      const prev = top.counts.get(symbol) ?? 0;
      if (prev === 0) top.order.push(symbol);
      top.counts.set(symbol, prev + factor);
      continue;
    }

    if (/[a-z]/.test(ch)) {
      return { error: `Element symbols must start with a capital letter (near "${ch}").` };
    }

    if (/\d/.test(ch)) {
      return { error: `Unexpected digit "${ch}" without a preceding element or group.` };
    }

    return { error: `Unexpected character "${ch}" in formula.` };
  }

  if (stack.length !== 1) {
    return { error: 'Unbalanced parentheses or brackets.' };
  }

  const root = stack[0];
  if (segmentMultiplier !== 1) {
    for (const sym of root.order) {
      root.counts.set(sym, (root.counts.get(sym) ?? 0) * segmentMultiplier);
    }
  }

  return { counts: root.counts, order: root.order };
}

export function parseAtomicMass(raw: string | number): number {
  if (typeof raw === 'number') {
    return Number.isFinite(raw) ? raw : 0;
  }
  const cleaned = raw.replace(/[()[\]\s]/g, '');
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function calculateMolarMass(input: string): MolarMassResult {
  const normalized = normalizeFormulaInput(input);
  if (!normalized) {
    return { ok: false, error: null };
  }

  const segments = normalized.split(/[·.*]/);
  const totalCounts = new Map<string, number>();
  const symbolOrder: string[] = [];

  for (const seg of segments) {
    const parsed = parseSegment(seg);
    if ('error' in parsed) {
      return { ok: false, error: parsed.error };
    }
    for (const sym of parsed.order) {
      const prev = totalCounts.get(sym) ?? 0;
      if (prev === 0) symbolOrder.push(sym);
      totalCounts.set(sym, prev + (parsed.counts.get(sym) ?? 0));
    }
  }

  if (symbolOrder.length === 0) {
    return { ok: false, error: 'Enter a valid chemical formula.' };
  }

  let molarMass = 0;
  let totalAtoms = 0;
  const preliminaryRows: { element: ChemicalElement; count: number; subtotalMass: number }[] = [];

  for (const sym of symbolOrder) {
    const element = ELEMENTS_BY_SYMBOL.get(sym);
    if (!element) {
      return { ok: false, error: `Unknown element symbol "${sym}".` };
    }
    const count = totalCounts.get(sym) ?? 0;
    const atomicMass = parseAtomicMass(element.atomicMass);
    const subtotalMass = count * atomicMass;
    molarMass += subtotalMass;
    totalAtoms += count;
    preliminaryRows.push({ element, count, subtotalMass });
  }

  const composition: CompositionRow[] = preliminaryRows.map((row) => ({
    ...row,
    massPercent: molarMass > 0 ? (row.subtotalMass / molarMass) * 100 : 0,
  }));

  return {
    ok: true,
    rawFormula: normalized,
    formattedFormula: formatFormulaWithSubscripts(normalized),
    molarMass,
    totalAtoms,
    composition,
  };
}

export function gramsToMoles(grams: number, molarMass: number): number | null {
  if (!Number.isFinite(grams) || !Number.isFinite(molarMass) || molarMass <= 0 || grams < 0) {
    return null;
  }
  return grams / molarMass;
}

export function molesToGrams(moles: number, molarMass: number): number | null {
  if (!Number.isFinite(moles) || !Number.isFinite(molarMass) || molarMass <= 0 || moles < 0) {
    return null;
  }
  return moles * molarMass;
}
