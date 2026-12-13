export type ElementCategory =
  | 'alkali-metal'
  | 'alkaline-earth'
  | 'transition-metal'
  | 'post-transition'
  | 'metalloid'
  | 'reactive-nonmetal'
  | 'noble-gas'
  | 'lanthanide'
  | 'actinide'
  | 'unknown';

export type PhysicalState = 'Solid' | 'Liquid' | 'Gas' | 'Unknown';

export interface CategoryMeta {
  id: ElementCategory;
  label: string;
  shortLabel: string;
  cellBg: string;
  cellBorder: string;
  cellText: string;
  highlightBg: string;
  highlightBorder: string;
  accentBg: string;
  accentText: string;
  swatchColor: string;
}

export const CATEGORIES: Record<ElementCategory, CategoryMeta> = {
  'alkali-metal': {
    id: 'alkali-metal',
    label: 'Alkali Metals',
    shortLabel: 'Alkali Metal',
    cellBg: 'bg-rose-50/90 hover:bg-rose-100',
    cellBorder: 'border-rose-200',
    cellText: 'text-rose-950',
    highlightBg: 'bg-rose-100 hover:bg-rose-200/80',
    highlightBorder: 'border-rose-500 ring-1 ring-rose-500/50 shadow-xs',
    accentBg: 'bg-rose-100',
    accentText: 'text-rose-800',
    swatchColor: '#E11D48',
  },
  'alkaline-earth': {
    id: 'alkaline-earth',
    label: 'Alkaline Earth Metals',
    shortLabel: 'Alkaline Earth',
    cellBg: 'bg-amber-50/90 hover:bg-amber-100',
    cellBorder: 'border-amber-200',
    cellText: 'text-amber-950',
    highlightBg: 'bg-amber-100 hover:bg-amber-200/80',
    highlightBorder: 'border-amber-500 ring-1 ring-amber-500/50 shadow-xs',
    accentBg: 'bg-amber-100',
    accentText: 'text-amber-900',
    swatchColor: '#D97706',
  },
  'transition-metal': {
    id: 'transition-metal',
    label: 'Transition Metals',
    shortLabel: 'Transition Metal',
    cellBg: 'bg-sky-50/90 hover:bg-sky-100',
    cellBorder: 'border-sky-200',
    cellText: 'text-sky-950',
    highlightBg: 'bg-sky-100 hover:bg-sky-200/80',
    highlightBorder: 'border-sky-500 ring-1 ring-sky-500/50 shadow-xs',
    accentBg: 'bg-sky-100',
    accentText: 'text-sky-900',
    swatchColor: '#0284C7',
  },
  'post-transition': {
    id: 'post-transition',
    label: 'Post-Transition Metals',
    shortLabel: 'Post-Transition',
    cellBg: 'bg-teal-50/90 hover:bg-teal-100',
    cellBorder: 'border-teal-200',
    cellText: 'text-teal-950',
    highlightBg: 'bg-teal-100 hover:bg-teal-200/80',
    highlightBorder: 'border-teal-500 ring-1 ring-teal-500/50 shadow-xs',
    accentBg: 'bg-teal-100',
    accentText: 'text-teal-900',
    swatchColor: '#0D9488',
  },
  metalloid: {
    id: 'metalloid',
    label: 'Metalloids',
    shortLabel: 'Metalloid',
    cellBg: 'bg-emerald-50/90 hover:bg-emerald-100',
    cellBorder: 'border-emerald-200',
    cellText: 'text-emerald-950',
    highlightBg: 'bg-emerald-100 hover:bg-emerald-200/80',
    highlightBorder: 'border-emerald-500 ring-1 ring-emerald-500/50 shadow-xs',
    accentBg: 'bg-emerald-100',
    accentText: 'text-emerald-900',
    swatchColor: '#059669',
  },
  'reactive-nonmetal': {
    id: 'reactive-nonmetal',
    label: 'Reactive Nonmetals',
    shortLabel: 'Nonmetal',
    cellBg: 'bg-indigo-50/90 hover:bg-indigo-100',
    cellBorder: 'border-indigo-200',
    cellText: 'text-indigo-950',
    highlightBg: 'bg-indigo-100 hover:bg-indigo-200/80',
    highlightBorder: 'border-indigo-500 ring-1 ring-indigo-500/50 shadow-xs',
    accentBg: 'bg-indigo-100',
    accentText: 'text-indigo-900',
    swatchColor: '#4F46E5',
  },
  'noble-gas': {
    id: 'noble-gas',
    label: 'Noble Gases',
    shortLabel: 'Noble Gas',
    cellBg: 'bg-violet-50/90 hover:bg-violet-100',
    cellBorder: 'border-violet-200',
    cellText: 'text-violet-950',
    highlightBg: 'bg-violet-100 hover:bg-violet-200/80',
    highlightBorder: 'border-violet-500 ring-1 ring-violet-500/50 shadow-xs',
    accentBg: 'bg-violet-100',
    accentText: 'text-violet-900',
    swatchColor: '#7C3AED',
  },
  lanthanide: {
    id: 'lanthanide',
    label: 'Lanthanides',
    shortLabel: 'Lanthanide',
    cellBg: 'bg-orange-50/90 hover:bg-orange-100',
    cellBorder: 'border-orange-200',
    cellText: 'text-orange-950',
    highlightBg: 'bg-orange-100 hover:bg-orange-200/80',
    highlightBorder: 'border-orange-500 ring-1 ring-orange-500/50 shadow-xs',
    accentBg: 'bg-orange-100',
    accentText: 'text-orange-900',
    swatchColor: '#EA580C',
  },
  actinide: {
    id: 'actinide',
    label: 'Actinides',
    shortLabel: 'Actinide',
    cellBg: 'bg-fuchsia-50/90 hover:bg-fuchsia-100',
    cellBorder: 'border-fuchsia-200',
    cellText: 'text-fuchsia-950',
    highlightBg: 'bg-fuchsia-100 hover:bg-fuchsia-200/80',
    highlightBorder: 'border-fuchsia-500 ring-1 ring-fuchsia-500/50 shadow-xs',
    accentBg: 'bg-fuchsia-100',
    accentText: 'text-fuchsia-900',
    swatchColor: '#C026D3',
  },
  unknown: {
    id: 'unknown',
    label: 'Unknown Properties',
    shortLabel: 'Unknown',
    cellBg: 'bg-slate-100/90 hover:bg-slate-200/80',
    cellBorder: 'border-slate-300',
    cellText: 'text-slate-900',
    highlightBg: 'bg-slate-200 hover:bg-slate-300/80',
    highlightBorder: 'border-slate-500 ring-1 ring-slate-500/50 shadow-xs',
    accentBg: 'bg-slate-200',
    accentText: 'text-slate-800',
    swatchColor: '#64748B',
  },
};

export const CATEGORY_LIST: CategoryMeta[] = [
  CATEGORIES['alkali-metal'],
  CATEGORIES['alkaline-earth'],
  CATEGORIES['transition-metal'],
  CATEGORIES['post-transition'],
  CATEGORIES.metalloid,
  CATEGORIES['reactive-nonmetal'],
  CATEGORIES['noble-gas'],
  CATEGORIES.lanthanide,
  CATEGORIES.actinide,
  CATEGORIES.unknown,
];
