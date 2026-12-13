import { Flame, FlaskConical, RotateCcw, Snowflake, Sparkles } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { ChemicalElement } from '../data/elements';
import { formatFormulaWithSubscripts } from '../utils/molarMass';
import { formatTemperatureValue, type TemperatureUnit } from '../utils/periodic';
import {
  balanceChemicalEquation,
  COMBINATION_REACTANTS_A,
  COMBINATION_REACTANTS_B,
  computeStoichiometryOutcome,
  predictPairwiseReaction,
  PRESET_REACTIONS,
  type ReactionDefinition,
} from '../utils/reactions';

type SimulatorMode = 'presets' | 'combine' | 'custom';

interface ReactionSimulatorProps {
  temperatureKelvin: number;
  tempUnit: TemperatureUnit;
  onSetTemperatureKelvin: (k: number) => void;
  onSelectElement: (element: ChemicalElement) => void;
}

const CUSTOM_EXAMPLES = [
  'C3H8 + O2 -> CO2 + H2O',
  'Fe + O2 -> Fe2O3',
  'KMnO4 + HCl -> KCl + MnCl2 + H2O + Cl2',
] as const;

export function ReactionSimulator({
  temperatureKelvin,
  tempUnit,
  onSetTemperatureKelvin,
  onSelectElement,
}: ReactionSimulatorProps) {
  const [mode, setMode] = useState<SimulatorMode>('presets');
  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    PRESET_REACTIONS[0].id
  );
  const [reactantAId, setReactantAId] = useState<string>('Na');
  const [reactantBId, setReactantBId] = useState<string>('Cl2');

  const [customInput, setCustomInput] = useState<string>(CUSTOM_EXAMPLES[0]);
  const [customError, setCustomError] = useState<string | null>(null);
  const [customReaction, setCustomReaction] = useState<ReactionDefinition>(() => {
    const bal = balanceChemicalEquation(CUSTOM_EXAMPLES[0]);
    if (bal.ok) {
      return {
        id: 'custom-init',
        title: 'Balanced Custom Equation',
        category: 'Redox',
        outcomeKind: 'exothermic',
        deltaHKJ: null,
        minTempK: 298,
        summary: 'Balanced atom-for-atom via exact rational matrix stoichiometry.',
        reactants: bal.reactants,
        products: bal.products,
        defaultMoles: bal.reactants.map((r) => r.coefficient),
      };
    }
    return PRESET_REACTIONS[0];
  });

  const activeReaction: ReactionDefinition = useMemo(() => {
    if (mode === 'presets') {
      return (
        PRESET_REACTIONS.find((r) => r.id === selectedPresetId) ??
        PRESET_REACTIONS[0]
      );
    }
    if (mode === 'combine') {
      return predictPairwiseReaction(reactantAId, reactantBId);
    }
    return customReaction;
  }, [mode, selectedPresetId, reactantAId, reactantBId, customReaction]);

  const [molesState, setMolesState] = useState<{
    reactionId: string;
    moles: number[];
  }>(() => ({
    reactionId: PRESET_REACTIONS[0].id,
    moles: [...PRESET_REACTIONS[0].defaultMoles],
  }));
  const [yieldPercent, setYieldPercent] = useState<number>(100);

  const reactantMoles = useMemo(
    () =>
      molesState.reactionId === activeReaction.id
        ? molesState.moles
        : activeReaction.defaultMoles,
    [molesState, activeReaction.id, activeReaction.defaultMoles]
  );

  const outcome = useMemo(
    () =>
      computeStoichiometryOutcome(
        activeReaction,
        reactantMoles,
        temperatureKelvin,
        yieldPercent
      ),
    [activeReaction, reactantMoles, temperatureKelvin, yieldPercent]
  );

  const handleApplyCustomEquation = (rawText?: string) => {
    const query = rawText ?? customInput;
    if (rawText !== undefined) {
      setCustomInput(rawText);
    }
    const balanced = balanceChemicalEquation(query);
    if (!balanced.ok) {
      setCustomError(balanced.error);
      return;
    }
    setCustomError(null);
    setCustomReaction({
      id: `custom-${Date.now()}`,
      title: 'Balanced Custom Equation',
      category:
        balanced.reactants.length === 1 && balanced.products.length > 1
          ? 'Decomposition'
          : balanced.reactants.length > 1 && balanced.products.length === 1
            ? 'Synthesis'
            : 'Redox',
      outcomeKind: 'exothermic',
      deltaHKJ: null,
      minTempK: 273,
      summary: 'Balanced atom-for-atom via exact rational matrix stoichiometry.',
      reactants: balanced.reactants,
      products: balanced.products,
      defaultMoles: balanced.reactants.map((r) => r.coefficient),
    });
  };

  const handleUpdateReactantMoles = (idx: number, val: number) => {
    const safe = Number.isFinite(val) ? Math.max(0, Math.min(50, val)) : 0;
    setMolesState((prev) => {
      const base =
        prev.reactionId === activeReaction.id
          ? prev.moles
          : activeReaction.defaultMoles;
      return {
        reactionId: activeReaction.id,
        moles: base.map((m, i) => (i === idx ? safe : m)),
      };
    });
  };

  const handleMatchStoichiometry = () => {
    setMolesState({
      reactionId: activeReaction.id,
      moles: activeReaction.reactants.map((r) => r.coefficient),
    });
  };

  // Determine unified molar scale for the SVG stoichiometry comparison bars
  const maxBarMoles = Math.max(
    1,
    ...outcome.reactantResults.map((r) => r.initialMoles),
    ...outcome.productResults.map((p) => p.producedMoles)
  );

  return (
    <div
      data-testid="reaction-simulator"
      className="flex flex-col gap-3.5 flex-1 min-h-0"
    >
      {/* Simulator Mode & Yield Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-200/80">
        <div
          role="group"
          aria-label="Reaction simulator input mode"
          className="w-full sm:w-auto grid grid-cols-3 sm:inline-flex items-center p-0.5 bg-slate-100 rounded-lg border border-slate-200/70"
        >
          {(
            [
              { id: 'presets', label: 'Presets' },
              { id: 'combine', label: 'Combinations' },
              { id: 'custom', label: 'Custom' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={mode === item.id}
              onClick={() => setMode(item.id)}
              className={`px-2 sm:px-2.5 py-1 text-[11.5px] sm:text-xs font-medium rounded-md transition-all flex items-center justify-center whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                mode === item.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs">
            <label
              htmlFor="reaction-yield-select"
              className="text-slate-500 font-medium whitespace-nowrap"
            >
              Yield:
            </label>
            <select
              id="reaction-yield-select"
              value={yieldPercent}
              onChange={(e) => setYieldPercent(Number(e.target.value))}
              className="px-2 py-1 text-xs font-mono font-semibold bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
            >
              <option value={100}>100%</option>
              <option value={85}>85%</option>
              <option value={70}>70%</option>
              <option value={50}>50%</option>
            </select>
          </div>

          <button
            type="button"
            onClick={handleMatchStoichiometry}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
            title="Set reactant amounts to exact balanced stoichiometric mole ratios"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            <span>Match Ratio</span>
          </button>
        </div>
      </div>

      {/* Mode-Specific Reaction Picker */}
      {mode === 'presets' ? (
        <div
          role="group"
          aria-label="Sample chemical reactions"
          className="flex flex-wrap items-center gap-1.5"
        >
          {PRESET_REACTIONS.map((rxn) => {
            const active = rxn.id === selectedPresetId;
            return (
              <button
                key={rxn.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedPresetId(rxn.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {rxn.title}
              </button>
            );
          })}
        </div>
      ) : mode === 'combine' ? (
        <div
          data-testid="combination-selector"
          className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-end gap-2.5 p-3 rounded-xl border border-slate-200/80 bg-slate-50/70"
        >
          <div>
            <label
              htmlFor="combine-reactant-a"
              className="block text-[11px] font-semibold text-slate-600 mb-1"
            >
              Reactant A (Metal / Fuel / Element)
            </label>
            <select
              id="combine-reactant-a"
              data-testid="combine-reactant-a"
              value={reactantAId}
              onChange={(e) => setReactantAId(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs font-medium bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
            >
              {COMBINATION_REACTANTS_A.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          <div className="hidden sm:flex items-center justify-center pb-1.5 text-sm font-mono font-bold text-slate-400">
            +
          </div>

          <div>
            <label
              htmlFor="combine-reactant-b"
              className="block text-[11px] font-semibold text-slate-600 mb-1"
            >
              Reactant B (Oxidizer / Reagent)
            </label>
            <select
              id="combine-reactant-b"
              data-testid="combine-reactant-b"
              value={reactantBId}
              onChange={(e) => setReactantBId(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs font-medium bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
            >
              {COMBINATION_REACTANTS_B.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-2 p-3 rounded-xl border border-slate-200/80 bg-slate-50/70">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleApplyCustomEquation();
            }}
            className="flex flex-col sm:flex-row gap-2"
          >
            <label htmlFor="custom-equation-input" className="sr-only">
              Unbalanced chemical equation
            </label>
            <input
              id="custom-equation-input"
              data-testid="custom-equation-input"
              type="text"
              value={customInput}
              onChange={(e) => {
                setCustomInput(e.target.value);
                if (customError) setCustomError(null);
              }}
              placeholder="e.g. C3H8 + O2 -> CO2 + H2O"
              spellCheck={false}
              className="flex-1 px-3 py-1.5 text-sm font-mono bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
            <button
              type="submit"
              data-testid="balance-equation-btn"
              className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
            >
              Balance & Simulate
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
            <span>Examples:</span>
            {CUSTOM_EXAMPLES.map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => handleApplyCustomEquation(ex)}
                className="px-2 py-0.5 font-mono text-[11px] rounded border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap"
              >
                {ex}
              </button>
            ))}
          </div>

          {customError && (
            <p
              role="alert"
              data-testid="custom-equation-error"
              className="text-xs font-medium text-rose-700"
            >
              {customError}
            </p>
          )}
        </div>
      )}

      {/* Balanced Equation & Predicted Reaction Outcome Banner */}
      <div className="rounded-xl border border-slate-200/90 bg-slate-50/60 px-4 py-3 flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-semibold text-slate-800">
              {activeReaction.title}
            </span>
            <span aria-hidden="true">·</span>
            <span>{activeReaction.category}</span>
            <span aria-hidden="true">·</span>
            <span
              data-testid="reaction-outcome-label"
              className={`inline-flex items-center gap-1 font-semibold ${
                activeReaction.outcomeKind === 'no-reaction'
                  ? 'text-slate-600'
                  : !outcome.tempReady
                    ? 'text-amber-700'
                    : outcome.thermalStatus === 'Endothermic'
                      ? 'text-sky-700'
                      : 'text-emerald-700'
              }`}
            >
              {outcome.thermalStatus === 'Endothermic' ? (
                <Snowflake className="w-3.5 h-3.5" aria-hidden="true" />
              ) : activeReaction.outcomeKind === 'no-reaction' ? (
                <FlaskConical className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Flame className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{outcome.outcomeLabel}</span>
            </span>
          </div>

          <div className="flex items-center gap-2 font-mono tabular-nums text-[11.5px]">
            {activeReaction.deltaHKJ !== null &&
              activeReaction.outcomeKind !== 'no-reaction' && (
                <span>
                  ΔH° ={' '}
                  <strong className="text-slate-900">
                    {activeReaction.deltaHKJ > 0 ? '+' : ''}
                    {activeReaction.deltaHKJ.toFixed(1)} kJ/mol
                  </strong>
                </span>
              )}
            {!outcome.tempReady && (
              <button
                type="button"
                onClick={() => onSetTemperatureKelvin(activeReaction.minTempK)}
                className="px-2 py-0.5 text-[11px] font-sans font-semibold rounded border border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 transition-colors whitespace-nowrap shrink-0"
              >
                Heat to {formatTemperatureValue(activeReaction.minTempK, tempUnit)}
              </button>
            )}
          </div>
        </div>

        {/* Balanced Equation Display */}
        <div
          data-testid="balanced-equation-display"
          className="text-base sm:text-lg font-mono font-bold text-slate-900 tracking-tight flex flex-wrap items-center gap-x-2 gap-y-1"
        >
          {activeReaction.reactants.map((r, idx) => (
            <span key={`eq-r-${r.formula}-${idx}`} className="inline-flex items-baseline">
              {idx > 0 && <span className="text-slate-400 mr-2 font-normal">+</span>}
              {r.coefficient > 1 && (
                <span className="text-blue-600 mr-1">{r.coefficient}</span>
              )}
              <span>{formatFormulaWithSubscripts(r.formula)}</span>
              <span className="text-[11px] font-normal text-slate-500 ml-0.5">
                ({r.state})
              </span>
            </span>
          ))}

          <span className="text-slate-400 mx-1 font-normal">
            {activeReaction.outcomeKind === 'no-reaction' ? '↛' : '→'}
          </span>

          {activeReaction.products.length > 0 ? (
            activeReaction.products.map((p, idx) => (
              <span key={`eq-p-${p.formula}-${idx}`} className="inline-flex items-baseline">
                {idx > 0 && <span className="text-slate-400 mr-2 font-normal">+</span>}
                {p.coefficient > 1 && (
                  <span className="text-emerald-700 mr-1">{p.coefficient}</span>
                )}
                <span>{formatFormulaWithSubscripts(p.formula)}</span>
                <span className="text-[11px] font-normal text-slate-500 ml-0.5">
                  ({p.state})
                </span>
              </span>
            ))
          ) : (
            <span className="text-sm font-sans font-medium text-slate-500">
              No stable reaction products
            </span>
          )}
        </div>

        <p className="text-xs text-slate-600 leading-relaxed">
          {activeReaction.summary}
        </p>
      </div>

      {/* Main Stoichiometry Workbench: Reactants Input vs Product Yields */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 flex-1 min-h-0">
        {/* Left: Stoichiometric Reactant Controls */}
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-semibold text-slate-600">
              Reactant Quantities
            </h3>
            <span className="text-[11px] font-mono tabular-nums text-slate-500">
              {outcome.isStoichiometricMatch
                ? 'Exact stoichiometric ratio'
                : outcome.limitingIndices.length > 0 &&
                    activeReaction.outcomeKind !== 'no-reaction'
                  ? `Limiting: ${outcome.limitingIndices
                      .map((i) => outcome.reactantResults[i]?.formattedFormula)
                      .join(', ')}`
                  : 'Enter reactant amounts'}
            </span>
          </div>

          <div className="flex flex-col gap-2">
            {outcome.reactantResults.map((r, idx) => {
              const sliderMax = Math.max(8, r.coefficient * 4);
              return (
                <div
                  key={`ctrl-${r.formula}-${idx}`}
                  data-testid={`reactant-card-${idx}`}
                  className="rounded-xl border border-slate-200/90 bg-white p-3 flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      {r.primaryElement ? (
                        <button
                          type="button"
                          onClick={() => onSelectElement(r.primaryElement!)}
                          title={`Inspect ${r.primaryElement.name} in sidebar`}
                          className="font-mono text-sm font-bold text-slate-900 hover:text-blue-600 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 rounded"
                        >
                          {r.formattedFormula}
                        </button>
                      ) : (
                        <span className="font-mono text-sm font-bold text-slate-900">
                          {r.formattedFormula}
                        </span>
                      )}
                      <span className="text-xs text-slate-500 truncate">
                        {r.name} · {r.molarMass.toFixed(2)} g/mol
                      </span>
                    </div>

                    {activeReaction.outcomeKind !== 'no-reaction' && (
                      <span
                        data-testid={`reactant-status-${idx}`}
                        className={`text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                          outcome.isStoichiometricMatch
                            ? 'text-emerald-700'
                            : r.isLimiting
                              ? 'text-amber-700'
                              : 'text-slate-500'
                        }`}
                      >
                        {outcome.isStoichiometricMatch
                          ? 'Stoichiometric'
                          : r.isLimiting
                            ? 'Limiting'
                            : 'Excess'}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      aria-label={`${r.name} moles slider`}
                      min={0}
                      max={sliderMax}
                      step={0.1}
                      value={Math.min(sliderMax, r.initialMoles)}
                      onChange={(e) =>
                        handleUpdateReactantMoles(idx, Number(e.target.value))
                      }
                      className="atlas-slider flex-1 cursor-pointer"
                    />
                    <div className="flex items-center gap-1 shrink-0">
                      <input
                        type="number"
                        aria-label={`${r.name} moles`}
                        data-testid={`reactant-moles-input-${idx}`}
                        min={0}
                        max={50}
                        step={0.1}
                        value={Number(r.initialMoles.toFixed(2))}
                        onChange={(e) =>
                          handleUpdateReactantMoles(idx, Number(e.target.value))
                        }
                        className="w-16 px-2 py-1 text-xs font-mono tabular-nums font-semibold text-right bg-slate-50 border border-slate-200 rounded-md text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
                      />
                      <span className="text-[11px] font-mono text-slate-500">
                        mol
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] font-mono tabular-nums text-slate-500">
                    <span className="whitespace-nowrap">
                      Input:{' '}
                      <strong className="text-slate-800">
                        {r.initialGrams.toFixed(2)} g
                      </strong>
                    </span>
                    <span className="whitespace-nowrap">
                      Used:{' '}
                      <strong className="text-slate-800">
                        {r.consumedMoles.toFixed(2)} mol
                      </strong>
                    </span>
                    <span className="whitespace-nowrap">
                      Left:{' '}
                      <strong className="text-slate-800">
                        {r.remainingMoles.toFixed(2)} mol ({r.remainingGrams.toFixed(1)} g)
                      </strong>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Predicted Outcomes, Product Yields & Mass Balance Chart */}
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-semibold text-slate-600">
              Predicted Products & Mass Balance
            </h3>
            {outcome.heatReleasedKJ !== null && (
              <span
                data-testid="reaction-heat-output"
                className="text-[11px] font-mono tabular-nums font-semibold text-slate-800"
              >
                {outcome.heatReleasedKJ < 0
                  ? `${Math.abs(outcome.heatReleasedKJ).toFixed(1)} kJ released`
                  : `${outcome.heatReleasedKJ.toFixed(1)} kJ absorbed`}
              </span>
            )}
          </div>

          {activeReaction.products.length === 0 ? (
            <div
              data-testid="no-reaction-card"
              className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-6 flex flex-col items-center justify-center text-center gap-1.5 flex-1"
            >
              <FlaskConical className="w-6 h-6 text-slate-400" aria-hidden="true" />
              <p className="text-sm font-semibold text-slate-800">
                No Chemical Reaction Predicted
              </p>
              <p className="text-xs text-slate-500 max-w-sm leading-relaxed">
                {activeReaction.summary}
              </p>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200/90 bg-white p-3.5 flex flex-col gap-3 flex-1">
              {/* Product Yield List */}
              <div className="divide-y divide-slate-100">
                {outcome.productResults.map((p, idx) => (
                  <div
                    key={`prod-${p.formula}-${idx}`}
                    data-testid={`product-row-${idx}`}
                    className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {p.primaryElement ? (
                        <button
                          type="button"
                          onClick={() => onSelectElement(p.primaryElement!)}
                          title={`Inspect ${p.primaryElement.name} in sidebar`}
                          className="font-mono text-sm font-bold text-slate-900 hover:text-blue-600 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 rounded"
                        >
                          {p.formattedFormula}
                        </button>
                      ) : (
                        <span className="font-mono text-sm font-bold text-slate-900">
                          {p.formattedFormula}
                        </span>
                      )}
                      <span className="text-xs text-slate-500 truncate">
                        {p.name} ({p.state}) · {p.molarMass.toFixed(2)} g/mol
                      </span>
                    </div>

                    <div className="text-right font-mono tabular-nums shrink-0">
                      <div
                        data-testid={`product-moles-${idx}`}
                        className="text-xs font-bold text-emerald-700"
                      >
                        {p.producedMoles.toFixed(2)} mol
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {p.producedGrams.toFixed(2)} g
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Molar Balance SVG Bar Comparison */}
              <div className="pt-2.5 border-t border-slate-100 flex flex-col gap-2">
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span className="font-medium">Stoichiometric Molar Balance</span>
                  <span className="flex items-center gap-2.5">
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2 h-2 rounded-xs bg-blue-600 inline-block" />
                      Consumed
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2 h-2 rounded-xs bg-slate-300 inline-block" />
                      Excess
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2 h-2 rounded-xs bg-emerald-600 inline-block" />
                      Formed
                    </span>
                  </span>
                </div>

                <div className="flex flex-col gap-1.5">
                  {outcome.reactantResults.map((r, idx) => {
                    const consumedPct = (r.consumedMoles / maxBarMoles) * 100;
                    const remPct = (r.remainingMoles / maxBarMoles) * 100;
                    return (
                      <div
                        key={`bar-r-${idx}`}
                        className="grid grid-cols-[64px_1fr_54px] items-center gap-2 text-[11px] font-mono tabular-nums"
                      >
                        <span className="font-semibold text-slate-700 truncate">
                          {r.formattedFormula}
                        </span>
                        <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden flex">
                          <div
                            className="h-full bg-blue-600 transition-[width] duration-150"
                            style={{ width: `${consumedPct}%` }}
                          />
                          <div
                            className="h-full bg-slate-300 transition-[width] duration-150"
                            style={{ width: `${remPct}%` }}
                          />
                        </div>
                        <span className="text-right text-slate-600">
                          {r.initialMoles.toFixed(1)}m
                        </span>
                      </div>
                    );
                  })}

                  {outcome.productResults.map((p, idx) => {
                    const prodPct = (p.producedMoles / maxBarMoles) * 100;
                    return (
                      <div
                        key={`bar-p-${idx}`}
                        className="grid grid-cols-[64px_1fr_54px] items-center gap-2 text-[11px] font-mono tabular-nums"
                      >
                        <span className="font-semibold text-emerald-800 truncate">
                          {p.formattedFormula}
                        </span>
                        <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full bg-emerald-600 rounded-full transition-[width] duration-150"
                            style={{ width: `${prodPct}%` }}
                          />
                        </div>
                        <span className="text-right font-semibold text-emerald-700">
                          +{p.producedMoles.toFixed(1)}m
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-auto pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-1.5 text-[11px] text-slate-500">
                <span className="inline-flex items-center gap-1 whitespace-nowrap">
                  <Sparkles className="w-3 h-3 text-slate-400" aria-hidden="true" />
                  Extent ξ ={' '}
                  <strong className="font-mono tabular-nums text-slate-800">
                    {outcome.extentMoles.toFixed(2)} mol
                  </strong>
                </span>
                <span>Click any formula to inspect its primary element</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
