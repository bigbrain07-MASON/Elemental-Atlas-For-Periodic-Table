import { useCallback, useRef } from 'react';
import {
  CATEGORIES,
  CATEGORY_LIST,
  type ElementCategory,
  type PhysicalState,
} from '../data/categories';
import type { ChemicalElement } from '../data/elements';
import {
  formatTemperatureValue,
  getNextElementByArrow,
  getPhaseAtTemperature,
  type PhaseCounts,
  type TemperatureUnit,
} from '../utils/periodic';

interface PeriodicTableGridProps {
  elements: ChemicalElement[];
  activeElement: ChemicalElement;
  pinnedNumber: number | null;
  matchedNumbers: Set<number>;
  activeCategory: ElementCategory | 'all';
  temperatureKelvin: number;
  tempUnit: TemperatureUnit;
  phaseCounts: PhaseCounts;
  onHoverElement: (element: ChemicalElement) => void;
  onNavigateElement: (element: ChemicalElement) => void;
  onTogglePinElement: (element: ChemicalElement) => void;
  onSelectCategory: (category: ElementCategory | 'all') => void;
  onUnpin: () => void;
  onLeaveGrid: () => void;
}

function getPhaseCode(state: PhysicalState): string {
  if (state === 'Solid') return 'S';
  if (state === 'Liquid') return 'L';
  if (state === 'Gas') return 'G';
  return '—';
}

const GROUP_NUMBERS = Array.from({ length: 18 }, (_, i) => i + 1);

export function PeriodicTableGrid({
  elements,
  activeElement,
  pinnedNumber,
  matchedNumbers,
  activeCategory,
  temperatureKelvin,
  tempUnit,
  phaseCounts,
  onHoverElement,
  onNavigateElement,
  onTogglePinElement,
  onSelectCategory,
  onUnpin,
  onLeaveGrid,
}: PeriodicTableGridProps) {
  const buttonRefs = useRef<Map<number, HTMLButtonElement>>(new Map());

  const setButtonRef = useCallback(
    (num: number) => (node: HTMLButtonElement | null) => {
      if (node) {
        buttonRefs.current.set(num, node);
      } else {
        buttonRefs.current.delete(num);
      }
    },
    []
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLButtonElement>, currentNumber: number) => {
      if (e.key === 'Escape') {
        onUnpin();
        return;
      }

      if (
        e.key === 'ArrowLeft' ||
        e.key === 'ArrowRight' ||
        e.key === 'ArrowUp' ||
        e.key === 'ArrowDown'
      ) {
        e.preventDefault();
        const nextNum = getNextElementByArrow(elements, currentNumber, e.key);
        if (nextNum !== currentNumber) {
          const nextButton = buttonRefs.current.get(nextNum);
          if (nextButton) {
            nextButton.focus();
          }
          const nextEl = elements.find((item) => item.number === nextNum);
          if (nextEl) {
            onNavigateElement(nextEl);
          }
        }
      }
    },
    [elements, onNavigateElement, onUnpin]
  );

  const hasFilterActive = matchedNumbers.size < elements.length;

  return (
    <section aria-label="Periodic Table of Elements" className="flex flex-col flex-1 justify-between gap-3">
      {/* Scroll container ensures 18-column grid never causes outer page overflow on narrow viewports */}
      <div className="w-full overflow-x-auto pb-1">
        <div className="min-w-[888px] select-none">
          {/* Group Column Headers 1..18 */}
          <div
            className="grid gap-[3px] mb-1 pl-6"
            style={{ gridTemplateColumns: 'repeat(18, minmax(0, 1fr))' }}
            aria-hidden="true"
          >
            {GROUP_NUMBERS.map((group) => (
              <div
                key={`group-${group}`}
                className="text-center text-[10px] font-mono tabular-nums text-slate-400 font-medium"
              >
                {group}
              </div>
            ))}
          </div>

          {/* Main 18-column × 10-row IUPAC layout with Period gutter */}
          <div className="flex">
            {/* Period Row Labels */}
            <div
              className="grid gap-[3px] w-6 shrink-0 pr-1.5"
              style={{
                gridTemplateRows:
                  'repeat(7, minmax(0, 1fr)) 10px repeat(2, minmax(0, 1fr))',
              }}
              aria-hidden="true"
            >
              {[1, 2, 3, 4, 5, 6, 7].map((p) => (
                <div
                  key={`period-${p}`}
                  className="flex items-center justify-end text-[10px] font-mono tabular-nums text-slate-400 font-medium"
                >
                  {p}
                </div>
              ))}
              <div />
              <div className="flex items-center justify-end text-[9px] font-mono text-slate-400">
                6*
              </div>
              <div className="flex items-center justify-end text-[9px] font-mono text-slate-400">
                7*
              </div>
            </div>

            {/* 18-Column Element Grid */}
            <div
              onMouseLeave={onLeaveGrid}
              className="grid gap-[3px] flex-1"
              style={{
                gridTemplateColumns: 'repeat(18, minmax(0, 1fr))',
                gridTemplateRows:
                  'repeat(7, minmax(47px, 1fr)) 10px repeat(2, minmax(47px, 1fr))',
              }}
            >
              {/* Lanthanide & Actinide series connector markers in Group 3 */}
              <button
                type="button"
                onClick={() =>
                  onSelectCategory(
                    activeCategory === 'lanthanide' ? 'all' : 'lanthanide'
                  )
                }
                aria-label="Highlight Lanthanides (57 to 71)"
                className={`rounded-md border border-dashed text-[10px] font-mono tabular-nums flex flex-col items-center justify-center leading-tight transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                  activeCategory === 'lanthanide'
                    ? 'bg-orange-100 border-orange-500 border-solid text-orange-950 font-semibold shadow-xs opacity-100'
                    : hasFilterActive
                      ? 'bg-orange-50/40 border-orange-300/80 text-orange-800 opacity-20 grayscale-[55%] hover:opacity-75'
                      : 'bg-orange-50/40 border-orange-300/80 text-orange-800 hover:bg-orange-100/70'
                }`}
                style={{ gridRow: 6, gridColumn: 3 }}
              >
                <span>57–71</span>
                <span className="text-[8px] font-sans font-medium">La–Lu</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onSelectCategory(
                    activeCategory === 'actinide' ? 'all' : 'actinide'
                  )
                }
                aria-label="Highlight Actinides (89 to 103)"
                className={`rounded-md border border-dashed text-[10px] font-mono tabular-nums flex flex-col items-center justify-center leading-tight transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                  activeCategory === 'actinide'
                    ? 'bg-fuchsia-100 border-fuchsia-500 border-solid text-fuchsia-950 font-semibold shadow-xs opacity-100'
                    : hasFilterActive
                      ? 'bg-fuchsia-50/40 border-fuchsia-300/80 text-fuchsia-800 opacity-20 grayscale-[55%] hover:opacity-75'
                      : 'bg-fuchsia-50/40 border-fuchsia-300/80 text-fuchsia-800 hover:bg-fuchsia-100/70'
                }`}
                style={{ gridRow: 7, gridColumn: 3 }}
              >
                <span>89–103</span>
                <span className="text-[8px] font-sans font-medium">Ac–Lr</span>
              </button>

              {/* All 118 Element Cells */}
              {elements.map((element) => {
                const cat = CATEGORIES[element.category];
                const isActive = activeElement.number === element.number;
                const isPinned = pinnedNumber === element.number;
                const isMatched = matchedNumbers.has(element.number);
                const isHighlighted = hasFilterActive && isMatched;
                const phase = getPhaseAtTemperature(element, temperatureKelvin);

                return (
                  <button
                    key={element.number}
                    ref={setButtonRef(element.number)}
                    type="button"
                    data-testid={`element-cell-${element.symbol}`}
                    data-highlighted={isHighlighted ? 'true' : 'false'}
                    aria-label={`${element.name}, atomic number ${element.number}, symbol ${element.symbol}`}
                    aria-pressed={isPinned}
                    onMouseEnter={() => onHoverElement(element)}
                    onFocus={() => onHoverElement(element)}
                    onClick={() => onTogglePinElement(element)}
                    onKeyDown={(e) => handleKeyDown(e, element.number)}
                    style={{
                      gridRow: element.gridRow,
                      gridColumn: element.gridCol,
                    }}
                    className={`group relative flex flex-col justify-between rounded-md border px-0.5 py-0.5 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] transition-[transform,opacity,background-color,border-color,box-shadow] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                      isHighlighted ? cat.highlightBg : cat.cellBg
                    } ${
                      isHighlighted ? cat.highlightBorder : cat.cellBorder
                    } ${cat.cellText} ${
                      isActive
                        ? 'z-20 ring-2 ring-slate-900 ring-offset-1 scale-[1.06] shadow-md'
                        : isHighlighted
                          ? 'z-10 hover:z-20 hover:scale-[1.06] hover:shadow-sm'
                          : 'z-0 hover:z-10 hover:scale-[1.05] hover:shadow-sm'
                    } ${
                      hasFilterActive && !isMatched
                        ? 'opacity-20 grayscale-[55%]'
                        : 'opacity-100'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full leading-none px-0.5">
                      <span className="text-[9px] font-mono tabular-nums font-medium opacity-75">
                        {element.number}
                      </span>
                      <span
                        className={`text-[8px] font-mono ${
                          isPinned
                            ? 'font-bold text-slate-900 opacity-100'
                            : 'opacity-60'
                        }`}
                        title={`Phase at ${formatTemperatureValue(temperatureKelvin, tempUnit)}: ${phase}`}
                      >
                        {isPinned ? 'PIN' : getPhaseCode(phase)}
                      </span>
                    </div>

                    <div className="text-center font-bold text-[14.5px] leading-tight tracking-tight">
                      {element.symbol}
                    </div>

                    <div className="text-[7px] xl:text-[7.5px] tracking-[-0.025em] leading-none truncate w-full text-center font-medium opacity-85 px-[1px]">
                      {element.name}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Category Filter Legend & Live Phase Distribution */}
      <div className="flex flex-col gap-2.5 pt-2.5 border-t border-slate-200/80">
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="Filter by element family"
        >
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            aria-pressed={activeCategory === 'all'}
            className={`px-2.5 py-1 text-xs font-medium rounded-lg border transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
              activeCategory === 'all'
                ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                : 'bg-white text-slate-600 border-slate-200 hover:text-slate-900 hover:border-slate-300'
            }`}
          >
            All Families
          </button>
          {CATEGORY_LIST.map((cat) => {
            const isSelected = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(isSelected ? 'all' : cat.id)}
                aria-pressed={isSelected}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-lg border transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                  isSelected
                    ? `${cat.highlightBg} ${cat.cellText} ${cat.highlightBorder} font-semibold shadow-xs`
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: cat.swatchColor }}
                  aria-hidden="true"
                />
                <span>{cat.shortLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Quiet unboxed phase & keyboard guide metadata */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
          <div
            data-testid="phase-summary"
            className="flex items-center gap-2 font-mono tabular-nums"
          >
            <span>S · {phaseCounts.Solid} Solid</span>
            <span aria-hidden="true">·</span>
            <span>L · {phaseCounts.Liquid} Liquid</span>
            <span aria-hidden="true">·</span>
            <span>G · {phaseCounts.Gas} Gas</span>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-slate-400">
            <span>Click cell to pin</span>
            <span aria-hidden="true">·</span>
            <span>Arrow keys navigate</span>
            <span aria-hidden="true">·</span>
            <span>Esc unpins</span>
          </div>
        </div>
      </div>
    </section>
  );
}
