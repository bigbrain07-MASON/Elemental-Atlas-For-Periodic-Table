import { useState } from 'react';
import { ChevronLeft, ChevronRight, Pin, PinOff, Volume2 } from 'lucide-react';
import { CATEGORIES, type ElementCategory } from '../data/categories';
import type { ChemicalElement } from '../data/elements';
import { ELEMENT_ISOTOPES } from '../data/isotopes';
import {
  filterIsotopes,
  formatDensity,
  formatNuclideNotation,
  formatTemperatureValue,
  getPhaseAtTemperature,
  type IsotopeFilter,
  type TemperatureUnit,
} from '../utils/periodic';
import { BohrModelExplorer } from './BohrModelExplorer';
import { CrystalLatticeExplorer } from './CrystalLatticeExplorer';
import { ElectronegativityExplorer } from './ElectronegativityExplorer';
import { ElectronShellDiagram } from './ElectronShellDiagram';
import { IonizationTrendExplorer } from './IonizationTrendExplorer';
import { SpectrumExplorer } from './SpectrumExplorer';

type InspectorTab =
  | 'properties'
  | 'bohr'
  | 'spectrum'
  | 'crystal'
  | 'ionization'
  | 'electronegativity'
  | 'isotopes';

interface ElementInspectorProps {
  element: ChemicalElement;
  isPinned: boolean;
  isCategoryActive: boolean;
  temperatureKelvin: number;
  tempUnit: TemperatureUnit;
  voiceEnabled: boolean;
  soundEnabled: boolean;
  isSpeaking: boolean;
  lastSpokenName: string | null;
  lastTonedName: string | null;
  needsInteractionHint: boolean;
  onSpeak: () => void;
  onTogglePin: () => void;
  onStepElement: (delta: -1 | 1) => void;
  onSelectElement: (element: ChemicalElement) => void;
  onSelectCategory: (category: ElementCategory) => void;
}

interface PropertyRowProps {
  label: string;
  value: string;
  mono?: boolean;
}

function PropertyRow({ label, value, mono = true }: PropertyRowProps) {
  return (
    <div className="flex flex-col justify-between py-[3px] border-b border-slate-100">
      <span className="text-[11px] font-medium text-slate-500">{label}</span>
      <span
        className={`text-[12.5px] font-semibold text-slate-900 mt-0.5 ${
          mono ? 'font-mono tabular-nums' : ''
        }`}
      >
        {value}
      </span>
    </div>
  );
}

export function ElementInspector({
  element,
  isPinned,
  isCategoryActive,
  temperatureKelvin,
  tempUnit,
  voiceEnabled,
  soundEnabled,
  isSpeaking,
  lastSpokenName,
  lastTonedName,
  needsInteractionHint,
  onSpeak,
  onTogglePin,
  onStepElement,
  onSelectElement,
  onSelectCategory,
}: ElementInspectorProps) {
  const [activeTab, setActiveTab] = useState<InspectorTab>('properties');
  const [isotopeFilter, setIsotopeFilter] = useState<IsotopeFilter>('all');

  const category = CATEGORIES[element.category];
  const activePhase = getPhaseAtTemperature(element, temperatureKelvin);
  const isotopeProfile = ELEMENT_ISOTOPES[element.number];
  const visibleIsotopes = isotopeProfile
    ? filterIsotopes(isotopeProfile.notableIsotopes, isotopeFilter)
    : [];

  return (
    <aside
      aria-label="Selected Element Property Summary"
      data-testid="element-inspector"
      className="bg-white border border-slate-200/90 rounded-2xl p-4 flex flex-col gap-2 h-full shadow-[0_1px_3px_rgba(15,23,42,0.03),0_10px_28px_-14px_rgba(15,23,42,0.08)]"
    >
      {/* Top Specimen Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`w-12 h-12 rounded-xl border flex flex-col items-center justify-center shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] ${category.cellBg} ${category.cellBorder} ${category.cellText}`}
          >
            <span className="text-[10px] font-mono tabular-nums font-medium leading-none opacity-80">
              {element.number}
            </span>
            <span className="text-[18px] font-bold leading-tight tracking-tight">
              {element.symbol}
            </span>
          </div>

          <div className="min-w-0">
            <h2
              data-testid="inspector-element-name"
              className="text-xl font-bold text-slate-900 tracking-tight truncate"
            >
              {element.name}
            </h2>
            <p className="text-xs text-slate-600 mt-0.5 flex flex-wrap items-center gap-x-1.5">
              <button
                type="button"
                onClick={() => onSelectCategory(element.category)}
                title={
                  isCategoryActive
                    ? `Clear ${category.label} highlight`
                    : `Highlight all ${category.label}`
                }
                className="underline decoration-slate-300 underline-offset-2 hover:text-slate-900 hover:decoration-slate-900 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 rounded"
              >
                {category.shortLabel}
              </button>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{element.block}-block</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {element.group ? `Group ${element.group}` : 'f-series'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                Period {element.period}
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Action Strip & Live Voice Status */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-slate-200/80">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onSpeak}
            aria-label={`Pronounce ${element.name}`}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-lg border border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
          >
            <Volume2 className="w-3.5 h-3.5 text-slate-700" aria-hidden="true" />
            <span>Say Name</span>
          </button>

          <button
            type="button"
            onClick={onTogglePin}
            aria-pressed={isPinned}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
              isPinned
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {isPinned ? (
              <>
                <PinOff className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Pinned</span>
              </>
            ) : (
              <>
                <Pin className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Pin</span>
              </>
            )}
          </button>
        </div>

        <div
          aria-live="polite"
          data-testid="speech-status"
          className="text-xs text-slate-500 font-medium"
        >
          {needsInteractionHint
            ? 'Click anywhere to enable sound & voice'
            : isSpeaking
              ? `Speaking: ${element.name}`
              : isPinned
                ? 'Pinned · Click cell or Esc to unlock hover'
                : voiceEnabled && lastSpokenName === element.name
                  ? `Announced: ${element.name}`
                  : soundEnabled && lastTonedName === element.name
                    ? `Tone: ${element.name}`
                    : voiceEnabled || soundEnabled
                      ? 'Hover any element to hear it'
                      : 'Sound & voice muted'}
        </div>
      </div>

      {/* Inspector View Switcher */}
      <div
        role="tablist"
        aria-label="Element inspector views"
        className="flex flex-col gap-0.5 p-0.5 bg-slate-100/90 border border-slate-200/70 rounded-lg"
      >
        <div className="grid grid-cols-4 gap-0.5">
          <button
            type="button"
            role="tab"
            id="inspector-tab-properties"
            aria-controls="inspector-panel-properties"
            aria-selected={activeTab === 'properties'}
            onClick={() => setActiveTab('properties')}
            className={`px-1 py-1 text-[10.5px] font-medium rounded-md transition-all flex items-center justify-center whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
              activeTab === 'properties'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Properties
          </button>
          <button
            type="button"
            role="tab"
            id="inspector-tab-bohr"
            aria-controls="inspector-panel-bohr"
            aria-selected={activeTab === 'bohr'}
            onClick={() => setActiveTab('bohr')}
            className={`px-1 py-1 text-[10.5px] font-medium rounded-md transition-all flex items-center justify-center whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
              activeTab === 'bohr'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Bohr Model
          </button>
          <button
            type="button"
            role="tab"
            id="inspector-tab-spectrum"
            aria-controls="inspector-panel-spectrum"
            aria-selected={activeTab === 'spectrum'}
            onClick={() => setActiveTab('spectrum')}
            className={`px-1 py-1 text-[10.5px] font-medium rounded-md transition-all flex items-center justify-center whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
              activeTab === 'spectrum'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Spectrum
          </button>
          <button
            type="button"
            role="tab"
            id="inspector-tab-crystal"
            aria-controls="inspector-panel-crystal"
            aria-selected={activeTab === 'crystal'}
            onClick={() => setActiveTab('crystal')}
            className={`px-1 py-1 text-[10.5px] font-medium rounded-md transition-all flex items-center justify-center whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
              activeTab === 'crystal'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Crystal
          </button>
        </div>

        <div className="grid grid-cols-3 gap-0.5">
          <button
            type="button"
            role="tab"
            id="inspector-tab-ionization"
            aria-controls="inspector-panel-ionization"
            aria-selected={activeTab === 'ionization'}
            onClick={() => setActiveTab('ionization')}
            className={`px-1.5 py-1 text-[10.5px] font-medium rounded-md transition-all flex items-center justify-center whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
              activeTab === 'ionization'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Ionization
          </button>
          <button
            type="button"
            role="tab"
            id="inspector-tab-electronegativity"
            aria-controls="inspector-panel-electronegativity"
            aria-selected={activeTab === 'electronegativity'}
            onClick={() => setActiveTab('electronegativity')}
            className={`px-1.5 py-1 text-[10.5px] font-medium rounded-md transition-all flex items-center justify-center whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
              activeTab === 'electronegativity'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Electronegativity
          </button>
          <button
            type="button"
            role="tab"
            id="inspector-tab-isotopes"
            aria-controls="inspector-panel-isotopes"
            aria-selected={activeTab === 'isotopes'}
            onClick={() => setActiveTab('isotopes')}
            className={`px-1.5 py-1 text-[10.5px] font-medium rounded-md transition-all flex items-center justify-center whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
              activeTab === 'isotopes'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Isotopes
          </button>
        </div>
      </div>

      {activeTab === 'properties' ? (
        <div
          role="tabpanel"
          id="inspector-panel-properties"
          aria-labelledby="inspector-tab-properties"
          className="flex flex-col gap-2 min-h-0 flex-1"
        >
          {/* Overview Summary */}
          <div>
            <h3 className="text-xs font-semibold text-slate-500 mb-0.5">
              Overview
            </h3>
            <p
              data-testid="inspector-summary"
              className="text-[12.5px] leading-[1.45] text-slate-700"
            >
              {element.summary}
            </p>
          </div>

          {/* Electron Configuration & Shell Diagram separated by hairline dividers */}
          <div className="py-1.5 border-y border-slate-200/80 flex items-center gap-3">
            <ElectronShellDiagram
              symbol={element.symbol}
              shells={element.shells}
              accentColor={category.swatchColor}
            />
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-medium text-slate-500">
                Electron Configuration
              </div>
              <div
                data-testid="inspector-electron-config"
                className="text-[12.5px] font-mono font-semibold text-slate-900 mt-0.5 break-words"
              >
                {element.electronConfiguration}
              </div>
              <div className="text-[11px] font-medium text-slate-500 mt-1">
                Electrons per Shell
              </div>
              <div className="text-xs font-mono tabular-nums font-medium text-slate-800 mt-0.5">
                {element.shells.join(' · ')}
              </div>
            </div>
          </div>

          {/* Key Quantitative Properties Grid */}
          <div>
            <h3 className="text-xs font-semibold text-slate-500 mb-0.5">
              Atomic & Physical Properties
            </h3>
            <div className="grid grid-cols-2 gap-x-4">
              <PropertyRow
                label="Atomic Mass"
                value={`${element.atomicMass} u`}
              />
              <PropertyRow
                label={`Phase at ${formatTemperatureValue(temperatureKelvin, tempUnit)}`}
                value={activePhase}
                mono={false}
              />
              <PropertyRow
                label="Melting Point"
                value={
                  element.number === 2 && element.meltingPoint !== null
                    ? `${formatTemperatureValue(element.meltingPoint, tempUnit)} (25 atm)`
                    : formatTemperatureValue(element.meltingPoint, tempUnit)
                }
              />
              <PropertyRow
                label="Boiling Point"
                value={formatTemperatureValue(element.boilingPoint, tempUnit)}
              />
              <PropertyRow
                label="Density"
                value={formatDensity(element.density)}
              />
              <PropertyRow
                label="Electronegativity"
                value={
                  element.electronegativity !== null
                    ? `${element.electronegativity.toFixed(2)} (Pauling)`
                    : '—'
                }
              />
              <PropertyRow
                label="Atomic Radius"
                value={
                  element.atomicRadius !== null ? `${element.atomicRadius} pm` : '—'
                }
              />
              <PropertyRow
                label="Ionization Energy"
                value={
                  element.ionizationEnergy !== null
                    ? `${element.ionizationEnergy.toFixed(3)} eV`
                    : '—'
                }
              />
              <PropertyRow
                label="Oxidation States"
                value={element.oxidationStates}
              />
              <PropertyRow
                label="Discovered"
                value={element.discoveryYear}
              />
            </div>
            <div className="pt-1">
              <span className="text-[11px] font-medium text-slate-500">
                Discoverer
              </span>
              <p
                data-testid="inspector-discoverer"
                className="text-xs font-medium text-slate-800 mt-0.5 leading-snug break-words"
              >
                {element.discoveredBy}
              </p>
            </div>
          </div>
        </div>
      ) : activeTab === 'bohr' ? (
        <div
          role="tabpanel"
          id="inspector-panel-bohr"
          aria-labelledby="inspector-tab-bohr"
          data-testid="inspector-bohr-panel"
          className="flex flex-col min-h-0 flex-1"
        >
          <BohrModelExplorer
            element={element}
            accentColor={category.swatchColor}
          />
        </div>
      ) : activeTab === 'spectrum' ? (
        <div
          role="tabpanel"
          id="inspector-panel-spectrum"
          aria-labelledby="inspector-tab-spectrum"
          data-testid="inspector-spectrum-panel"
          className="flex flex-col min-h-0 flex-1"
        >
          <SpectrumExplorer element={element} />
        </div>
      ) : activeTab === 'ionization' ? (
        <div
          role="tabpanel"
          id="inspector-panel-ionization"
          aria-labelledby="inspector-tab-ionization"
          data-testid="inspector-ionization-panel"
          className="flex flex-col min-h-0 flex-1"
        >
          <IonizationTrendExplorer
            element={element}
            onSelectElement={onSelectElement}
          />
        </div>
      ) : activeTab === 'crystal' ? (
        <div
          role="tabpanel"
          id="inspector-panel-crystal"
          aria-labelledby="inspector-tab-crystal"
          data-testid="inspector-crystal-panel"
          className="flex flex-col min-h-0 flex-1"
        >
          <CrystalLatticeExplorer
            element={element}
            accentColor={category.swatchColor}
          />
        </div>
      ) : activeTab === 'electronegativity' ? (
        <div
          role="tabpanel"
          id="inspector-panel-electronegativity"
          aria-labelledby="inspector-tab-electronegativity"
          data-testid="inspector-electronegativity-panel"
          className="flex flex-col min-h-0 flex-1"
        >
          <ElectronegativityExplorer
            element={element}
            onSelectElement={onSelectElement}
          />
        </div>
      ) : (
        <div
          role="tabpanel"
          id="inspector-panel-isotopes"
          aria-labelledby="inspector-tab-isotopes"
          data-testid="inspector-isotopes-panel"
          className="flex flex-col gap-2 min-h-0 flex-1"
        >
          {isotopeProfile ? (
            <>
              {/* Known & Stable Summary + Filter */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p
                  data-testid="isotopes-summary"
                  className="text-xs text-slate-600 font-medium"
                >
                  <span className="font-mono tabular-nums text-slate-900 font-semibold">
                    {isotopeProfile.knownIsotopesCount}
                  </span>{' '}
                  {isotopeProfile.knownIsotopesCount === 1
                    ? 'known isotope'
                    : 'known isotopes'}
                  <span aria-hidden="true"> · </span>
                  <span className="font-mono tabular-nums text-slate-900 font-semibold">
                    {isotopeProfile.stableIsotopesCount}
                  </span>{' '}
                  stable
                </p>

                <div
                  role="group"
                  aria-label="Filter isotopes by stability"
                  className="inline-flex items-center p-0.5 bg-slate-100 rounded-md border border-slate-200/70"
                >
                  {(['all', 'stable', 'radioactive'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      aria-pressed={isotopeFilter === mode}
                      onClick={() => setIsotopeFilter(mode)}
                      className={`px-2 py-0.5 text-[11px] font-medium rounded transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                        isotopeFilter === mode
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {mode === 'all'
                        ? 'All'
                        : mode === 'stable'
                          ? 'Stable'
                          : 'Radioactive'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Scrollable Nuclide Table */}
              <div className="flex-1 min-h-0 max-h-[395px] overflow-y-auto border border-slate-200/80 rounded-xl bg-slate-50/40">
                {visibleIsotopes.length === 0 ? (
                  <div
                    data-testid="isotopes-empty-state"
                    className="px-3 py-8 text-center text-xs text-slate-500"
                  >
                    {isotopeFilter === 'stable'
                      ? `No stable isotopes exist for ${element.name}.`
                      : `No radioactive isotopes listed under this filter for ${element.name}.`}
                  </div>
                ) : (
                  <table className="w-full text-left border-collapse">
                    <thead className="sticky top-0 bg-slate-50/95 backdrop-blur-xs border-b border-slate-200/80 z-10">
                      <tr className="text-[11px] font-semibold text-slate-500">
                        <th className="py-1.5 pl-2.5 pr-1.5">Nuclide</th>
                        <th className="py-1.5 px-1.5 text-right">N</th>
                        <th className="py-1.5 px-1.5">Half-Life</th>
                        <th className="py-1.5 pl-1.5 pr-2.5 text-right">Decay</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {visibleIsotopes.map((iso) => {
                        const neutrons = iso.massNumber - element.number;
                        return (
                          <tr
                            key={iso.massNumber}
                            className="hover:bg-slate-50/70 transition-colors"
                          >
                            <td className="py-1.5 pl-2.5 pr-1.5 align-top">
                              <div className="text-[12.5px] font-semibold text-slate-900 font-mono tabular-nums">
                                {formatNuclideNotation(
                                  iso.massNumber,
                                  element.symbol
                                )}
                              </div>
                              {iso.abundance && (
                                <div className="text-[10.5px] text-slate-500 font-mono tabular-nums">
                                  {iso.abundance}
                                </div>
                              )}
                            </td>
                            <td className="py-1.5 px-1.5 text-[12px] font-mono tabular-nums text-slate-600 text-right align-top">
                              {neutrons}
                            </td>
                            <td className="py-1.5 px-1.5 align-top">
                              {iso.isStable ? (
                                <span className="text-[12px] font-semibold text-emerald-700">
                                  Stable
                                </span>
                              ) : (
                                <span className="text-[12px] font-mono tabular-nums font-medium text-slate-900">
                                  {iso.halfLife}
                                </span>
                              )}
                            </td>
                            <td className="py-1.5 pl-1.5 pr-2.5 text-[12px] font-mono text-slate-700 text-right align-top whitespace-nowrap">
                              {iso.decayMode}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>

              {/* Decay Notation Legend */}
              <p className="text-[10.5px] leading-relaxed text-slate-500 pt-0.5">
                <span className="font-semibold text-slate-600">Decay key:</span>{' '}
                <span className="font-mono">α</span> alpha ·{' '}
                <span className="font-mono">β⁻</span> beta⁻ ·{' '}
                <span className="font-mono">β⁺</span> positron ·{' '}
                <span className="font-mono">ε</span> capture ·{' '}
                <span className="font-mono">IT</span> isomeric ·{' '}
                <span className="font-mono">SF</span> fission
              </p>
            </>
          ) : (
            <p className="text-xs text-slate-500 py-4">
              Isotope profile unavailable for {element.name}.
            </p>
          )}
        </div>
      )}

      {/* Sequential Element Navigation */}
      <div className="flex items-center justify-between pt-2 border-t border-slate-200/80 mt-auto">
        <button
          type="button"
          onClick={() => onStepElement(-1)}
          disabled={element.number <= 1}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
        >
          <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Previous</span>
        </button>

        <span className="text-xs font-mono tabular-nums text-slate-500">
          Element {element.number} / 118
        </span>

        <button
          type="button"
          onClick={() => onStepElement(1)}
          disabled={element.number >= 118}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
        >
          <span>Next</span>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}
