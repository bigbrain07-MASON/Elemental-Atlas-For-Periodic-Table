import { Music, RotateCcw, Scale, Search, Volume2, VolumeX, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ElementInspector } from './components/ElementInspector';
import { MolarMassModal } from './components/MolarMassModal';
import { PeriodicTableGrid } from './components/PeriodicTableGrid';
import { PuttyCursor } from './components/PuttyCursor';
import { ReactionSimulator } from './components/ReactionSimulator';
import { CATEGORIES, type ElementCategory } from './data/categories';
import { ELEMENTS, type ChemicalElement } from './data/elements';
import { useSpeechAnnouncer } from './hooks/useSpeechAnnouncer';
import {
  countPhasesAtTemperature,
  filterElementNumbers,
  formatTemperatureValue,
  matchesBroadGroup,
  pickBestMatchingElement,
  type BroadGroupFilter,
  type TemperatureUnit,
} from './utils/periodic';

const DEFAULT_ELEMENT = ELEMENTS[0]; // Hydrogen
const ROOM_TEMP_KELVIN = 298.15;

const TOP_NAV_FILTERS: { id: BroadGroupFilter; label: string }[] = [
  { id: 'all', label: 'All Elements' },
  { id: 'metals', label: 'Metals' },
  { id: 'metalloids', label: 'Metalloids' },
  { id: 'nonmetals', label: 'Nonmetals' },
];

export default function App() {
  const [hoveredNumber, setHoveredNumber] = useState<number>(DEFAULT_ELEMENT.number);
  const [pinnedNumber, setPinnedNumber] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [broadGroup, setBroadGroup] = useState<BroadGroupFilter>('all');
  const [activeCategory, setActiveCategory] = useState<ElementCategory | 'all'>('all');
  const [temperatureKelvin, setTemperatureKelvin] = useState<number>(ROOM_TEMP_KELVIN);
  const [tempUnit, setTempUnit] = useState<TemperatureUnit>('K');
  const [isCalculatorOpen, setIsCalculatorOpen] = useState<boolean>(false);
  const [workspaceTab, setWorkspaceTab] = useState<'table' | 'reactions'>('table');

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const speech = useSpeechAnnouncer();

  const activeNumber = pinnedNumber ?? hoveredNumber;
  const activeElement = useMemo(
    () => ELEMENTS.find((el) => el.number === activeNumber) ?? DEFAULT_ELEMENT,
    [activeNumber]
  );

  const matchedNumbers = useMemo(
    () =>
      filterElementNumbers(ELEMENTS, {
        query: searchQuery,
        category: activeCategory,
        broadGroup,
      }),
    [searchQuery, activeCategory, broadGroup]
  );

  const phaseCounts = useMemo(
    () => countPhasesAtTemperature(ELEMENTS, temperatureKelvin),
    [temperatureKelvin]
  );

  // Global keyboard shortcuts: '/' or Cmd/Ctrl+K focuses search, Esc unpins when idle
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (isCalculatorOpen) {
        return;
      }

      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
        return;
      }

      if (!isTyping && e.key === '/') {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }

      if (!isTyping && e.key === 'Escape' && pinnedNumber !== null) {
        setPinnedNumber(null);
        speech.playUiCue('clear');
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [isCalculatorOpen, pinnedNumber, speech]);

  const handleHoverElement = useCallback(
    (element: ChemicalElement) => {
      if (pinnedNumber !== null) {
        return;
      }
      setHoveredNumber(element.number);
      speech.speakElement(element);
    },
    [pinnedNumber, speech]
  );

  const handleNavigateElement = useCallback(
    (element: ChemicalElement) => {
      if (pinnedNumber !== null) {
        setPinnedNumber(element.number);
      }
      setHoveredNumber(element.number);
      speech.speakElement(element, { immediate: true, mode: 'hover' });
    },
    [pinnedNumber, speech]
  );

  const handleTogglePinElement = useCallback(
    (element: ChemicalElement) => {
      if (pinnedNumber === element.number) {
        setPinnedNumber(null);
        setHoveredNumber(element.number);
        speech.playUiCue('clear');
      } else {
        setPinnedNumber(element.number);
        setHoveredNumber(element.number);
        speech.speakElement(element, { immediate: true, mode: 'pin' });
      }
    },
    [pinnedNumber, speech]
  );

  const handleInspectorTogglePin = useCallback(() => {
    if (pinnedNumber === activeElement.number) {
      setPinnedNumber(null);
      speech.playUiCue('clear');
    } else {
      setPinnedNumber(activeElement.number);
      speech.speakElement(activeElement, { immediate: true, mode: 'pin' });
    }
  }, [activeElement, pinnedNumber, speech]);

  const handleStepElement = useCallback(
    (delta: -1 | 1) => {
      const targetNum = Math.min(118, Math.max(1, activeElement.number + delta));
      const target = ELEMENTS.find((el) => el.number === targetNum);
      if (!target) return;
      if (pinnedNumber !== null) {
        setPinnedNumber(target.number);
      }
      setHoveredNumber(target.number);
      speech.speakElement(target, { immediate: true, mode: 'hover' });
    },
    [activeElement.number, pinnedNumber, speech]
  );

  const handleBroadGroupChange = useCallback(
    (group: BroadGroupFilter) => {
      setBroadGroup(group);
      setActiveCategory('all');
      speech.playUiCue(group === 'all' ? 'clear' : 'filter');

      if (group !== 'all') {
        const pinnedEl =
          pinnedNumber !== null
            ? ELEMENTS.find((el) => el.number === pinnedNumber)
            : null;
        if (pinnedEl && !matchesBroadGroup(pinnedEl.category, group)) {
          setPinnedNumber(null);
        }
        if (!matchesBroadGroup(activeElement.category, group)) {
          const firstInGroup = ELEMENTS.find((el) =>
            matchesBroadGroup(el.category, group)
          );
          if (firstInGroup) {
            setHoveredNumber(firstInGroup.number);
          }
        }
      }
    },
    [activeElement.category, pinnedNumber, speech]
  );

  const handleSelectCategory = useCallback(
    (category: ElementCategory | 'all') => {
      setActiveCategory(category);
      setBroadGroup('all');
      speech.playUiCue(category === 'all' ? 'clear' : 'filter');

      if (category !== 'all') {
        const pinnedEl =
          pinnedNumber !== null
            ? ELEMENTS.find((el) => el.number === pinnedNumber)
            : null;
        if (pinnedEl && pinnedEl.category !== category) {
          setPinnedNumber(null);
        }
        const firstInFamily = ELEMENTS.find((el) => el.category === category);
        if (firstInFamily && activeElement.category !== category) {
          setHoveredNumber(firstInFamily.number);
        }
      }
    },
    [activeElement.category, pinnedNumber, speech]
  );

  const handleSearchChange = useCallback(
    (value: string) => {
      setSearchQuery(value);
      const trimmed = value.trim();
      if (trimmed.length > 0) {
        const matches = filterElementNumbers(ELEMENTS, {
          query: trimmed,
          category: activeCategory,
          broadGroup,
        });
        const bestEl = pickBestMatchingElement(ELEMENTS, matches, trimmed);
        if (bestEl) {
          if (pinnedNumber !== null && bestEl.number !== pinnedNumber) {
            setPinnedNumber(null);
          }
          setHoveredNumber(bestEl.number);
        }
      }
    },
    [activeCategory, broadGroup, pinnedNumber]
  );

  const handleSearchKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter' && matchedNumbers.size > 0) {
        const bestEl = pickBestMatchingElement(ELEMENTS, matchedNumbers, searchQuery);
        if (bestEl) {
          setHoveredNumber(bestEl.number);
          setPinnedNumber(bestEl.number);
          speech.speakElement(bestEl, { immediate: true, mode: 'pin' });
        }
      } else if (e.key === 'Escape') {
        setSearchQuery('');
        searchInputRef.current?.blur();
      }
    },
    [matchedNumbers, searchQuery, speech]
  );

  const activeCategoryLabel =
    activeCategory !== 'all' ? CATEGORIES[activeCategory].label : null;

  return (
    <div id="top" className="min-h-screen bg-[#f5f5f7] text-slate-900 flex flex-col">
      <PuttyCursor />

      {/* Top Bar: Frosted Apple 3-zone contract */}
      <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-xl border-b border-slate-200/80 px-4 sm:px-6 h-13 flex items-center justify-between gap-8 shrink-0">
        <a
          href="#top"
          className="text-[17px] font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 rounded"
        >
          Elemental Atlas
        </a>

        <nav
          aria-label="Element classifications"
          className="hidden md:flex items-center gap-6 text-[13.5px] font-medium"
        >
          {TOP_NAV_FILTERS.map((item) => {
            const isActive = broadGroup === item.id && activeCategory === 'all';
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleBroadGroupChange(item.id)}
                className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                  isActive
                    ? 'border-slate-900 text-slate-950 font-semibold'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => speech.setVoiceEnabled(!speech.voiceEnabled)}
            aria-pressed={speech.voiceEnabled}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
              speech.voiceEnabled
                ? 'bg-slate-900 text-white border-slate-900 hover:bg-slate-800 shadow-xs'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            {speech.voiceEnabled ? (
              <>
                <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Voice: On</span>
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Voice: Off</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Workspace Controls Toolbar */}
      <div className="bg-white/75 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 py-2">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-3">
          {/* Search Input */}
          <div className="flex items-center gap-3 flex-1 min-w-[240px] max-w-sm">
            <div className="relative flex-1">
              <label htmlFor="element-search" className="sr-only">
                Search elements by name, symbol, or atomic number
              </label>
              <Search
                className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                id="element-search"
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                placeholder="Search element, symbol, or #…"
                className="w-full pl-8.5 pr-8 sm:pr-10 py-1.5 text-[13px] bg-white border border-slate-200/90 rounded-lg text-slate-900 placeholder:text-slate-400 shadow-[inset_0_1px_2px_rgba(15,23,42,0.03)] focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-0.5 rounded"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              ) : (
                <kbd
                  aria-hidden="true"
                  className="hidden sm:inline-block absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-mono text-slate-400 pointer-events-none"
                >
                  /
                </kbd>
              )}
            </div>
            <span
              data-testid="match-count"
              className="text-xs font-mono tabular-nums text-slate-500 whitespace-nowrap"
            >
              {matchedNumbers.size === 118
                ? '118 elements'
                : `${matchedNumbers.size} match${matchedNumbers.size === 1 ? '' : 'es'}`}
            </span>
          </div>

          {/* Mobile Broad Classification Selector */}
          <div className="flex md:hidden items-center gap-1 overflow-x-auto">
            {TOP_NAV_FILTERS.map((item) => {
              const isActive = broadGroup === item.id && activeCategory === 'all';
              return (
                <button
                  key={`mobile-${item.id}`}
                  type="button"
                  onClick={() => handleBroadGroupChange(item.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-lg border whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-600 border-slate-200'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Temperature Phase Probe & Tactile Sound Toggle */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2.5">
              <label
                htmlFor="temperature-slider"
                className="text-xs font-medium text-slate-600 whitespace-nowrap"
              >
                Temperature:
              </label>
              <span
                data-testid="temperature-readout"
                className="text-xs font-mono tabular-nums font-semibold text-slate-900 min-w-[82px]"
              >
                {formatTemperatureValue(temperatureKelvin, tempUnit)}
              </span>
              <input
                id="temperature-slider"
                type="range"
                min={1}
                max={6000}
                step={1}
                value={Math.round(temperatureKelvin)}
                onChange={(e) => setTemperatureKelvin(Number(e.target.value))}
                className="atlas-slider w-28 sm:w-36 cursor-pointer"
              />
            </div>

            <div className="flex items-center p-0.5 bg-slate-100 rounded-lg border border-slate-200/70">
              <button
                type="button"
                onClick={() => setTempUnit('K')}
                aria-pressed={tempUnit === 'K'}
                className={`px-2 py-0.5 text-xs font-mono font-medium rounded-md transition-all duration-150 ${
                  tempUnit === 'K'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                K
              </button>
              <button
                type="button"
                onClick={() => setTempUnit('C')}
                aria-pressed={tempUnit === 'C'}
                className={`px-2 py-0.5 text-xs font-mono font-medium rounded-md transition-all duration-150 ${
                  tempUnit === 'C'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                °C
              </button>
            </div>

            {Math.abs(temperatureKelvin - ROOM_TEMP_KELVIN) > 0.5 && (
              <button
                type="button"
                onClick={() => setTemperatureKelvin(ROOM_TEMP_KELVIN)}
                aria-label="Reset temperature to 298.15 K"
                className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 border border-slate-200 rounded-lg bg-white hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                <span>298 K</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => speech.setSoundEnabled(!speech.soundEnabled)}
              aria-pressed={speech.soundEnabled}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-lg border transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                speech.soundEnabled
                  ? 'bg-white text-slate-900 border-slate-300 shadow-xs hover:bg-slate-50'
                  : 'bg-slate-100/80 text-slate-500 border-slate-200 hover:text-slate-700'
              }`}
            >
              <Music className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{speech.soundEnabled ? 'Sound: On' : 'Sound: Off'}</span>
            </button>

            <button
              type="button"
              data-testid="open-molar-mass"
              onClick={() => setIsCalculatorOpen(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-lg border border-slate-300 bg-white text-slate-900 shadow-xs hover:bg-slate-50 transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
            >
              <Scale className="w-3.5 h-3.5 text-slate-700" aria-hidden="true" />
              <span>Molar Mass</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Split Workstation */}
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 py-4 flex">
        <div className="flex flex-col lg:flex-row items-stretch gap-5 w-full">
          {/* Primary Stage: Periodic Table / Reaction Simulator Tabs */}
          <div className="w-full flex-1 min-w-0 bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 flex flex-col shadow-[0_1px_3px_rgba(15,23,42,0.03),0_10px_28px_-14px_rgba(15,23,42,0.08)]">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="sr-only">
                  {workspaceTab === 'table'
                    ? 'Periodic Table of Elements'
                    : 'Chemical Reaction Simulator'}
                </h1>
                <div
                  role="tablist"
                  aria-label="Primary workspace views"
                  className="inline-flex items-center p-0.5 bg-slate-100/90 border border-slate-200/70 rounded-lg"
                >
                  <button
                    type="button"
                    role="tab"
                    id="workspace-tab-table"
                    aria-controls="workspace-panel-table"
                    aria-selected={workspaceTab === 'table'}
                    onClick={() => setWorkspaceTab('table')}
                    className={`px-3 py-1 text-xs sm:text-[13px] font-semibold rounded-md transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                      workspaceTab === 'table'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Periodic Table
                  </button>
                  <button
                    type="button"
                    role="tab"
                    id="workspace-tab-reactions"
                    aria-controls="workspace-panel-reactions"
                    aria-selected={workspaceTab === 'reactions'}
                    onClick={() => setWorkspaceTab('reactions')}
                    className={`px-3 py-1 text-xs sm:text-[13px] font-semibold rounded-md transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                      workspaceTab === 'reactions'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Reaction Simulator
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span>
                  {workspaceTab === 'reactions'
                    ? 'Balance equations, test combinations, and predict yields'
                    : activeCategoryLabel
                      ? `Highlighting ${ELEMENTS.filter((el) => el.category === activeCategory).length} ${activeCategoryLabel.toLowerCase()}`
                      : pinnedNumber !== null
                        ? `Pinned on ${activeElement.name}`
                        : 'Move your cursor over any element to hear its name and inspect its properties'}
                </span>
                {workspaceTab === 'table' && activeCategoryLabel && (
                  <>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={() => handleSelectCategory('all')}
                      className="font-medium text-slate-900 underline decoration-slate-300 underline-offset-2 hover:decoration-slate-900"
                    >
                      Clear highlight
                    </button>
                  </>
                )}
              </div>
            </div>

            {workspaceTab === 'table' ? (
              <div
                role="tabpanel"
                id="workspace-panel-table"
                aria-labelledby="workspace-tab-table"
                className="flex flex-col flex-1 min-h-0"
              >
                {matchedNumbers.size === 0 ? (
                  <div className="py-8 text-center border border-dashed border-slate-200 rounded-xl mb-4 bg-slate-50/50">
                    <p className="text-sm font-medium text-slate-700">
                      {activeCategoryLabel
                        ? `No matches in ${activeCategoryLabel} for "${searchQuery}"`
                        : `No elements match "${searchQuery}"`}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setActiveCategory('all');
                        setBroadGroup('all');
                      }}
                      className="mt-2.5 px-3 py-1.5 text-xs font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors"
                    >
                      Reset Filters
                    </button>
                  </div>
                ) : null}

                <PeriodicTableGrid
                  elements={ELEMENTS}
                  activeElement={activeElement}
                  pinnedNumber={pinnedNumber}
                  matchedNumbers={matchedNumbers}
                  activeCategory={activeCategory}
                  temperatureKelvin={temperatureKelvin}
                  tempUnit={tempUnit}
                  phaseCounts={phaseCounts}
                  onHoverElement={handleHoverElement}
                  onNavigateElement={handleNavigateElement}
                  onTogglePinElement={handleTogglePinElement}
                  onSelectCategory={handleSelectCategory}
                  onUnpin={() => {
                    setPinnedNumber(null);
                    speech.playUiCue('clear');
                  }}
                  onLeaveGrid={speech.resetLastSpoken}
                />
              </div>
            ) : (
              <div
                role="tabpanel"
                id="workspace-panel-reactions"
                aria-labelledby="workspace-tab-reactions"
                data-testid="workspace-panel-reactions"
                className="flex flex-col flex-1 min-h-0"
              >
                <ReactionSimulator
                  temperatureKelvin={temperatureKelvin}
                  tempUnit={tempUnit}
                  onSetTemperatureKelvin={setTemperatureKelvin}
                  onSelectElement={(el) => {
                    setPinnedNumber(el.number);
                    setHoveredNumber(el.number);
                    speech.speakElement(el, { immediate: true, mode: 'pin' });
                  }}
                />
              </div>
            )}
          </div>

          {/* Right Dock: Detailed Property Summary Inspector */}
          <div className="w-full lg:w-[356px] xl:w-[372px] shrink-0">
            <ElementInspector
              element={activeElement}
              isPinned={pinnedNumber === activeElement.number}
              isCategoryActive={activeCategory === activeElement.category}
              temperatureKelvin={temperatureKelvin}
              tempUnit={tempUnit}
              voiceEnabled={speech.voiceEnabled}
              soundEnabled={speech.soundEnabled}
              isSpeaking={speech.isSpeaking}
              lastSpokenName={speech.lastSpokenName}
              lastTonedName={speech.lastTonedName}
              needsInteractionHint={speech.needsInteractionHint}
              onSpeak={() =>
                speech.speakElement(activeElement, {
                  immediate: true,
                  bypassMute: true,
                  mode: 'pin',
                })
              }
              onTogglePin={handleInspectorTogglePin}
              onStepElement={handleStepElement}
              onSelectElement={handleNavigateElement}
              onSelectCategory={(cat) =>
                handleSelectCategory(activeCategory === cat ? 'all' : cat)
              }
            />
          </div>
        </div>
      </main>

      <MolarMassModal
        isOpen={isCalculatorOpen}
        activeElement={activeElement}
        onClose={() => setIsCalculatorOpen(false)}
        onInspectElement={(el) => {
          setPinnedNumber(el.number);
          setHoveredNumber(el.number);
          setIsCalculatorOpen(false);
          speech.speakElement(el, { immediate: true, mode: 'pin' });
        }}
      />
    </div>
  );
}
