import { ArrowLeftRight, Plus, Scale, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CATEGORIES } from '../data/categories';
import type { ChemicalElement } from '../data/elements';
import {
  calculateMolarMass,
  FORMULA_PRESETS,
  gramsToMoles,
  molesToGrams,
} from '../utils/molarMass';

interface MolarMassModalProps {
  isOpen: boolean;
  activeElement: ChemicalElement;
  onClose: () => void;
  onInspectElement: (element: ChemicalElement) => void;
}

export function MolarMassModal({
  isOpen,
  activeElement,
  onClose,
  onInspectElement,
}: MolarMassModalProps) {
  const [formula, setFormula] = useState<string>('C6H12O6');
  const [massInput, setMassInput] = useState<string>('100');
  const [molesInput, setMolesInput] = useState<string>(() => {
    const res = calculateMolarMass('C6H12O6');
    if (!res.ok) return '';
    const mol = gramsToMoles(100, res.molarMass);
    return mol !== null ? mol.toFixed(4) : '';
  });
  const [lastEditedField, setLastEditedField] = useState<'mass' | 'moles'>('mass');

  const inputRef = useRef<HTMLInputElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const converterStateRef = useRef({
    massInput,
    molesInput,
    lastEditedField,
  });
  converterStateRef.current = { massInput, molesInput, lastEditedField };

  const result = useMemo(() => calculateMolarMass(formula), [formula]);
  const activeMolarMass = result.ok ? result.molarMass : null;

  // Focus formula input when opened, restore focus on close, and bind Escape key
  useEffect(() => {
    if (!isOpen) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;

    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    }, 30);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown, true);
      const returnTarget = previousFocusRef.current;
      previousFocusRef.current = null;
      if (returnTarget && document.contains(returnTarget)) {
        returnTarget.focus();
      }
    };
  }, [isOpen, onClose]);

  // Keep stoichiometry converter synced only when formula molar mass changes
  useEffect(() => {
    if (activeMolarMass === null) return;
    const { massInput: curMass, molesInput: curMoles, lastEditedField: activeField } =
      converterStateRef.current;
    if (activeField === 'mass') {
      const g = Number(curMass);
      if (curMass.trim() === '' || !Number.isFinite(g) || g < 0) {
        setMolesInput('');
        return;
      }
      const mol = gramsToMoles(g, activeMolarMass);
      setMolesInput(mol !== null ? mol.toFixed(4) : '');
    } else {
      const mol = Number(curMoles);
      if (curMoles.trim() === '' || !Number.isFinite(mol) || mol < 0) {
        setMassInput('');
        return;
      }
      const g = molesToGrams(mol, activeMolarMass);
      setMassInput(g !== null ? g.toFixed(3) : '');
    }
  }, [activeMolarMass]);

  if (!isOpen) return null;

  const handleMassChange = (val: string) => {
    setLastEditedField('mass');
    setMassInput(val);
    if (!result.ok) return;
    if (val.trim() === '') {
      setMolesInput('');
      return;
    }
    const g = Number(val);
    const mol = gramsToMoles(g, result.molarMass);
    setMolesInput(mol !== null ? mol.toFixed(4) : '');
  };

  const handleMolesChange = (val: string) => {
    setLastEditedField('moles');
    setMolesInput(val);
    if (!result.ok) return;
    if (val.trim() === '') {
      setMassInput('');
      return;
    }
    const mol = Number(val);
    const g = molesToGrams(mol, result.molarMass);
    setMassInput(g !== null ? g.toFixed(3) : '');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/35 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="molar-mass-title"
        data-testid="molar-mass-dialog"
        className="w-full max-w-[540px] max-h-[90vh] bg-white border border-slate-200/90 rounded-2xl shadow-[0_20px_60px_-15px_rgba(15,23,42,0.22)] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-slate-200/80 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <Scale className="w-4 h-4 text-slate-700 shrink-0" aria-hidden="true" />
            <h2
              id="molar-mass-title"
              className="text-base font-bold text-slate-900 tracking-tight truncate"
            >
              Molecular Weight Calculator
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close molecular weight calculator"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 flex flex-col gap-4 overflow-y-auto">
          {/* Formula Input Row */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="chemical-formula-input"
                className="text-xs font-semibold text-slate-600"
              >
                Chemical Formula
              </label>
              <button
                type="button"
                onClick={() => setFormula((prev) => `${prev}${activeElement.symbol}`)}
                className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded-md border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
              >
                <Plus className="w-3 h-3" aria-hidden="true" />
                <span>Add {activeElement.symbol}</span>
              </button>
            </div>

            <div className="relative">
              <input
                ref={inputRef}
                id="chemical-formula-input"
                data-testid="chemical-formula-input"
                type="text"
                value={formula}
                onChange={(e) => setFormula(e.target.value)}
                placeholder="e.g. H2O, Ca(OH)2, CuSO4·5H2O"
                spellCheck={false}
                autoComplete="off"
                className="w-full pl-3.5 pr-9 py-2.5 text-[15px] font-mono font-medium bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900"
              />
              {formula && (
                <button
                  type="button"
                  onClick={() => {
                    setFormula('');
                    inputRef.current?.focus();
                  }}
                  aria-label="Clear formula"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-slate-400 hover:text-slate-700"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <p className="text-[11px] text-slate-500">
              Supports parentheses, brackets, and hydrate dots (e.g.{' '}
              <span className="font-mono text-slate-700">K4[Fe(CN)6]</span> or{' '}
              <span className="font-mono text-slate-700">CuSO4.5H2O</span>).
            </p>
          </div>

          {/* Preset Formulas */}
          <div
            role="group"
            aria-label="Sample chemical formulas"
            className="flex flex-wrap items-center gap-1.5"
          >
            {FORMULA_PRESETS.map((preset) => {
              const isSelected =
                formula.trim().toLowerCase() === preset.formula.toLowerCase();
              return (
                <button
                  key={preset.formula}
                  type="button"
                  title={preset.name}
                  onClick={() => setFormula(preset.formula)}
                  className={`px-2.5 py-1 text-xs font-mono rounded-lg border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                    isSelected
                      ? 'bg-slate-900 text-white border-slate-900 font-semibold'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          {/* Result / Error / Empty State */}
          {result.ok ? (
            <>
              {/* Calibrated Molar Mass Readout + Mole Converter */}
              <div className="bg-slate-50/80 border border-slate-200/80 rounded-xl p-3.5 flex flex-col gap-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-medium text-slate-500">
                      Molar Mass ·{' '}
                      <span className="font-mono text-slate-800 font-semibold">
                        {result.formattedFormula}
                      </span>
                    </div>
                    <div
                      data-testid="molar-mass-readout"
                      className="text-2xl font-mono tabular-nums font-bold text-slate-900 mt-0.5"
                    >
                      {result.molarMass.toFixed(3)}{' '}
                      <span className="text-xs font-medium text-slate-500">
                        g/mol
                      </span>
                    </div>
                  </div>
                  <div className="text-xs text-slate-600 font-mono tabular-nums">
                    {result.totalAtoms} {result.totalAtoms === 1 ? 'atom' : 'atoms'}
                    <span aria-hidden="true"> · </span>
                    {result.composition.length}{' '}
                    {result.composition.length === 1 ? 'element' : 'elements'}
                  </div>
                </div>

                {/* Bidirectional Mass <-> Moles Converter */}
                <div className="pt-2.5 border-t border-slate-200/80 grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-end gap-2">
                  <div>
                    <label
                      htmlFor="converter-grams"
                      className="block text-[11px] font-medium text-slate-500 mb-1"
                    >
                      Mass (g)
                    </label>
                    <input
                      id="converter-grams"
                      data-testid="converter-grams"
                      type="number"
                      min="0"
                      step="any"
                      value={massInput}
                      onChange={(e) => handleMassChange(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums font-semibold bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
                    />
                  </div>
                  <div className="hidden sm:flex items-center justify-center pb-2 text-slate-400">
                    <ArrowLeftRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </div>
                  <div>
                    <label
                      htmlFor="converter-moles"
                      className="block text-[11px] font-medium text-slate-500 mb-1"
                    >
                      Amount (mol)
                    </label>
                    <input
                      id="converter-moles"
                      data-testid="converter-moles"
                      type="number"
                      min="0"
                      step="any"
                      value={molesInput}
                      onChange={(e) => handleMolesChange(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums font-semibold bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
                    />
                  </div>
                </div>
              </div>

              {/* Elemental Mass Composition Breakdown */}
              <div className="flex flex-col gap-1.5">
                <h3 className="text-xs font-semibold text-slate-600">
                  Elemental Mass Breakdown
                </h3>
                <div className="max-h-[210px] overflow-y-auto border border-slate-200/80 rounded-xl bg-white divide-y divide-slate-100">
                  {result.composition.map((row) => {
                    const cat = CATEGORIES[row.element.category];
                    return (
                      <div
                        key={row.element.symbol}
                        className="px-3 py-2 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <button
                            type="button"
                            onClick={() => onInspectElement(row.element)}
                            title={`Inspect ${row.element.name} in Elemental Atlas`}
                            className={`w-8 h-8 rounded-lg border flex items-center justify-center text-xs font-bold shrink-0 transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${cat.cellBg} ${cat.cellBorder} ${cat.cellText}`}
                          >
                            {row.element.symbol}
                          </button>
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => onInspectElement(row.element)}
                              className="text-xs font-semibold text-slate-900 hover:underline text-left truncate block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 rounded"
                            >
                              {row.element.name}
                            </button>
                            <div className="text-[11px] font-mono tabular-nums text-slate-500">
                              ×{row.count} · {row.element.atomicMass} u
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <div className="w-20 hidden sm:block">
                            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className="h-full rounded-full"
                                style={{
                                  width: `${Math.max(2, Math.min(100, row.massPercent))}%`,
                                  backgroundColor: cat.swatchColor,
                                }}
                              />
                            </div>
                          </div>
                          <div className="text-right font-mono tabular-nums">
                            <div className="text-xs font-semibold text-slate-900">
                              {row.subtotalMass.toFixed(3)} g/mol
                            </div>
                            <div className="text-[11px] text-slate-500">
                              {row.massPercent.toFixed(2)}%
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          ) : result.error ? (
            <div
              role="alert"
              data-testid="molar-mass-error"
              className="px-3.5 py-3 rounded-xl border border-rose-200 bg-rose-50/70 text-xs font-medium text-rose-800"
            >
              {result.error}
            </div>
          ) : (
            <div className="px-3.5 py-6 rounded-xl border border-dashed border-slate-200 bg-slate-50/50 text-center text-xs text-slate-500">
              Enter a chemical formula above or choose a sample compound to calculate molar mass.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
