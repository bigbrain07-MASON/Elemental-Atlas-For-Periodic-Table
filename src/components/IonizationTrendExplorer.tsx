import { useEffect, useMemo, useState } from 'react';
import { ELEMENTS, type ChemicalElement } from '../data/elements';
import { ELEMENT_IONIZATION } from '../data/ionization';
import {
  computeYNormalized,
  convertIonizationEnergy,
  detectCoreShellJump,
  formatIonizationEnergy,
  formatIonizationSourceLabel,
  getAcrossGroupsSeries,
  getDownGroupSeries,
  getIonOrderLabel,
  getIonTransitionLabel,
  type IonizationChartMode,
  type IonizationScaleMode,
  type IonizationUnit,
} from '../utils/ionization';

interface IonizationTrendExplorerProps {
  element: ChemicalElement;
  onSelectElement: (element: ChemicalElement) => void;
}

const SERIES_META = [
  {
    orderIndex: 0,
    label: 'IE₁',
    color: '#2563eb', // Cobalt blue
    dash: undefined,
  },
  {
    orderIndex: 1,
    label: 'IE₂',
    color: '#d97706', // Telemetry amber
    dash: '4 2',
  },
  {
    orderIndex: 2,
    label: 'IE₃',
    color: '#0d9488', // Calibrated teal
    dash: '2 2',
  },
] as const;

function formatAxisTick(value: number, unit: IonizationUnit): string {
  if (unit === 'eV') {
    return value >= 100 ? `${Math.round(value)}` : value >= 10 ? `${value.toFixed(0)}` : `${value.toFixed(1)}`;
  }
  if (value >= 1000) {
    return `${(value / 1000).toFixed(value >= 10000 ? 0 : 1)}k`;
  }
  return `${Math.round(value)}`;
}

export function IonizationTrendExplorer({
  element,
  onSelectElement,
}: IonizationTrendExplorerProps) {
  const [chartMode, setChartMode] = useState<IonizationChartMode>('across-groups');
  const [scaleMode, setScaleMode] = useState<IonizationScaleMode>('log');
  const [unit, setUnit] = useState<IonizationUnit>('eV');
  const [visibleOrders, setVisibleOrders] = useState<number[]>([0, 1, 2]);
  const [hoveredSymbol, setHoveredSymbol] = useState<string | null>(null);

  const profile = ELEMENT_IONIZATION[element.number];
  const potentialsEv = profile?.potentialsEv ?? [];
  const coreJump = useMemo(
    () => detectCoreShellJump(potentialsEv, element),
    [potentialsEv, element]
  );

  // If user switches to an f-series element (group === null) while on down-group, fall back to across-groups
  const effectiveMode: IonizationChartMode =
    chartMode === 'down-group' && element.group === null
      ? 'across-groups'
      : chartMode;

  const comparisonSeries = useMemo(() => {
    if (effectiveMode === 'down-group') {
      return getDownGroupSeries(ELEMENTS, element);
    }
    return getAcrossGroupsSeries(ELEMENTS, element);
  }, [effectiveMode, element]);

  // Clear temporary hover highlight when element changes
  useEffect(() => {
    setHoveredSymbol(null);
  }, [element.number, effectiveMode]);

  const toggleOrder = (orderIndex: number) => {
    setVisibleOrders((prev) => {
      if (prev.includes(orderIndex)) {
        if (prev.length === 1) return prev; // keep at least one curve visible
        return prev.filter((idx) => idx !== orderIndex);
      }
      return [...prev, orderIndex].sort((a, b) => a - b);
    });
  };

  // SVG plot geometry
  const svgW = 320;
  const svgH = 154;
  const padL = 36;
  const padR = 10;
  const padT = 18;
  const padB = 22;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const focusedPoint =
    comparisonSeries.points.find((p) => p.element.symbol === hoveredSymbol) ??
    comparisonSeries.points.find((p) => p.element.number === element.number) ??
    comparisonSeries.points[0];

  // Compute y-bounds across visible series
  const { minY, maxY, yTicks } = useMemo(() => {
    const values: number[] = [];
    if (effectiveMode === 'successive') {
      for (const ev of potentialsEv) {
        values.push(convertIonizationEnergy(ev, unit));
      }
    } else {
      for (const pt of comparisonSeries.points) {
        for (const orderIdx of visibleOrders) {
          const ev = pt.potentialsEv[orderIdx];
          if (ev !== undefined) {
            values.push(convertIonizationEnergy(ev, unit));
          }
        }
      }
    }

    if (values.length === 0) {
      return { minY: 0, maxY: 100, yTicks: [0, 50, 100] };
    }

    const rawMin = Math.min(...values);
    const rawMax = Math.max(...values);

    if (scaleMode === 'log') {
      const safeMin = Math.max(1, Math.floor(rawMin * 0.78));
      const safeMax = Math.max(safeMin * 1.5, Math.ceil(rawMax * 1.15));
      const mid = Math.sqrt(safeMin * safeMax);
      return {
        minY: safeMin,
        maxY: safeMax,
        yTicks: [safeMin, mid, safeMax],
      };
    }

    const safeMin = 0;
    const safeMax = Math.max(10, Math.ceil(rawMax * 1.08));
    return {
      minY: safeMin,
      maxY: safeMax,
      yTicks: [0, safeMax / 2, safeMax],
    };
  }, [effectiveMode, potentialsEv, comparisonSeries.points, visibleOrders, unit, scaleMode]);

  const toY = (val: number) => {
    const norm = computeYNormalized(val, minY, maxY, scaleMode);
    return padT + plotH - norm * plotH;
  };

  return (
    <div
      data-testid="ionization-explorer"
      className="flex flex-col gap-2 min-h-0 flex-1"
    >
      {/* Top Mode & Unit Controls */}
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <div
          role="group"
          aria-label="Ionization chart comparison mode"
          className="inline-flex items-center p-0.5 bg-slate-100 rounded-md border border-slate-200/70"
        >
          <button
            type="button"
            aria-pressed={effectiveMode === 'across-groups'}
            onClick={() => setChartMode('across-groups')}
            className={`px-1.5 py-0.5 text-[10.5px] font-medium rounded transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
              effectiveMode === 'across-groups'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Across Groups
          </button>
          <button
            type="button"
            disabled={element.group === null}
            aria-pressed={effectiveMode === 'down-group'}
            onClick={() => setChartMode('down-group')}
            className={`px-1.5 py-0.5 text-[10.5px] font-medium rounded transition-colors whitespace-nowrap shrink-0 disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
              effectiveMode === 'down-group'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Group {element.group ?? '—'}
          </button>
          <button
            type="button"
            aria-pressed={effectiveMode === 'successive'}
            onClick={() => setChartMode('successive')}
            className={`px-1.5 py-0.5 text-[10.5px] font-medium rounded transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
              effectiveMode === 'successive'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Successive
          </button>
        </div>

        <div className="flex items-center gap-1">
          <div
            role="group"
            aria-label="Y-axis scale"
            className="inline-flex items-center p-0.5 bg-slate-100 rounded-md border border-slate-200/70"
          >
            {(['log', 'linear'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                aria-pressed={scaleMode === mode}
                onClick={() => setScaleMode(mode)}
                className={`px-1.5 py-0.5 text-[10.5px] font-medium rounded transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                  scaleMode === mode
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {mode === 'log' ? 'Log' : 'Lin'}
              </button>
            ))}
          </div>

          <div
            role="group"
            aria-label="Energy unit"
            className="inline-flex items-center p-0.5 bg-slate-100 rounded-md border border-slate-200/70"
          >
            {(['eV', 'kJ/mol'] as const).map((u) => (
              <button
                key={u}
                type="button"
                aria-pressed={unit === u}
                onClick={() => setUnit(u)}
                className={`px-1.5 py-0.5 text-[10.5px] font-mono font-medium rounded transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                  unit === u
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {u}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Series Filter Legend (Multi-Potential Comparison) */}
      {effectiveMode !== 'successive' ? (
        <div className="flex items-center justify-between gap-2">
          <span
            data-testid="ionization-series-title"
            className="text-[11px] font-medium text-slate-600 truncate"
          >
            {comparisonSeries.title}
          </span>

          <div
            role="group"
            aria-label="Toggle ionization potential orders"
            className="flex items-center gap-1 shrink-0"
          >
            {SERIES_META.map((s) => {
              const active = visibleOrders.includes(s.orderIndex);
              return (
                <button
                  key={s.label}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleOrder(s.orderIndex)}
                  className={`inline-flex items-center gap-1 px-1.5 py-0.5 text-[10.5px] font-mono font-medium rounded border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                    active
                      ? 'bg-white text-slate-900 border-slate-300 shadow-xs'
                      : 'bg-slate-50 text-slate-400 border-slate-200/80 hover:text-slate-600'
                  }`}
                >
                  <span
                    className="w-2 h-0.5 rounded-full inline-block"
                    style={{
                      backgroundColor: active ? s.color : '#cbd5e1',
                    }}
                    aria-hidden="true"
                  />
                  <span>{s.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2">
          <span
            data-testid="ionization-series-title"
            className="text-[11px] font-medium text-slate-600 truncate"
          >
            {element.name} · {potentialsEv.length}{' '}
            {potentialsEv.length === 1 ? 'step' : 'steps'}
          </span>
          {coreJump && (
            <span
              data-testid="core-jump-summary"
              className="text-[10.5px] font-mono font-semibold text-amber-700 whitespace-nowrap shrink-0"
            >
              Core jump at IE{coreJump.jumpOrder} (×{coreJump.ratio.toFixed(1)})
            </span>
          )}
        </div>
      )}

      {/* Interactive Chart Stage */}
      <div className="rounded-xl border border-slate-200/90 bg-slate-50/60 p-2">
        {effectiveMode === 'successive' && potentialsEv.length === 0 ? (
          <div
            data-testid="ionization-empty-state"
            className="py-10 px-3 text-center text-xs text-slate-500"
          >
            Experimental ionization potentials have not yet been measured for{' '}
            {element.name}.
          </div>
        ) : (
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            role="img"
            aria-label={
              effectiveMode === 'successive'
                ? `Successive ionization energy chart for ${element.name}`
                : `${comparisonSeries.title} ionization potential trend chart`
            }
            data-testid="ionization-trend-svg"
            className="w-full h-auto block select-none"
            onMouseLeave={() => setHoveredSymbol(null)}
          >
            {/* Plot background */}
            <rect
              x={padL}
              y={padT}
              width={plotW}
              height={plotH}
              rx={4}
              fill="#ffffff"
              stroke="#e2e8f0"
              strokeWidth={0.8}
            />

            {/* Y-axis horizontal gridlines & labels */}
            {yTicks.map((tickVal, idx) => {
              const y = toY(tickVal);
              return (
                <g key={`y-${idx}`}>
                  <line
                    x1={padL}
                    y1={y}
                    x2={padL + plotW}
                    y2={y}
                    stroke="#e2e8f0"
                    strokeDasharray={idx === 0 && scaleMode === 'linear' ? undefined : '2 2'}
                    strokeWidth={0.7}
                  />
                  <text
                    x={padL - 4}
                    y={y}
                    textAnchor="end"
                    dominantBaseline="central"
                    fontSize="8"
                    fontFamily="var(--font-mono)"
                    fill="#64748b"
                  >
                    {formatAxisTick(tickVal, unit)}
                  </text>
                </g>
              );
            })}

            {/* Unit label cleanly aligned above top-left corner of plot box */}
            <text
              x={padL}
              y={11}
              textAnchor="start"
              fontSize="7.5"
              fontWeight="600"
              fontFamily="var(--font-mono)"
              fill="#64748b"
            >
              {unit === 'eV' ? 'eV' : 'kJ/mol'}
            </text>

            {effectiveMode !== 'successive' ? (
              <>
                {/* Crosshair line for focused element */}
                {focusedPoint && (() => {
                  const ptIdx = comparisonSeries.points.findIndex(
                    (p) => p.element.number === focusedPoint.element.number
                  );
                  const count = comparisonSeries.points.length;
                  const x =
                    count <= 1
                      ? padL + plotW / 2
                      : padL + 10 + (ptIdx / (count - 1)) * (plotW - 20);
                  return (
                    <line
                      x1={x}
                      y1={padT}
                      x2={x}
                      y2={padT + plotH}
                      stroke="#0f172a"
                      strokeOpacity={0.18}
                      strokeWidth={1}
                    />
                  );
                })()}

                {/* Multi-series polylines (IE1, IE2, IE3) */}
                {SERIES_META.filter((s) => visibleOrders.includes(s.orderIndex)).map(
                  (series) => {
                    const count = comparisonSeries.points.length;
                    const coords = comparisonSeries.points
                      .map((pt, idx) => {
                        const ev = pt.potentialsEv[series.orderIndex];
                        if (ev === undefined) return null;
                        const x =
                          count <= 1
                            ? padL + plotW / 2
                            : padL + 10 + (idx / (count - 1)) * (plotW - 20);
                        const y = toY(convertIonizationEnergy(ev, unit));
                        return { x, y, pt, ev };
                      })
                      .filter(
                        (c): c is NonNullable<typeof c> => c !== null
                      );

                    if (coords.length === 0) return null;

                    const pathD = coords
                      .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
                      .join(' ');

                    return (
                      <g key={`series-${series.label}`}>
                        {coords.length > 1 && (
                          <path
                            d={pathD}
                            fill="none"
                            stroke={series.color}
                            strokeWidth={1.65}
                            strokeDasharray={series.dash}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        )}
                        {coords.map((c) => {
                          const isCurrent = c.pt.element.number === element.number;
                          const isFocused =
                            c.pt.element.number === focusedPoint?.element.number;

                          if (series.orderIndex === 1) {
                            const r = isCurrent || isFocused ? 3.2 : 2.1;
                            return (
                              <rect
                                key={`pt-${series.label}-${c.pt.element.number}`}
                                x={c.x - r}
                                y={c.y - r}
                                width={r * 2}
                                height={r * 2}
                                rx={0.8}
                                fill={isCurrent ? '#0f172a' : series.color}
                                stroke="#ffffff"
                                strokeWidth={0.9}
                              />
                            );
                          }

                          if (series.orderIndex === 2) {
                            const s = isCurrent || isFocused ? 3.8 : 2.6;
                            return (
                              <polygon
                                key={`pt-${series.label}-${c.pt.element.number}`}
                                points={`${c.x},${c.y - s} ${c.x - s * 0.88},${c.y + s * 0.72} ${c.x + s * 0.88},${c.y + s * 0.72}`}
                                fill={isCurrent ? '#0f172a' : series.color}
                                stroke="#ffffff"
                                strokeWidth={0.8}
                              />
                            );
                          }

                          return (
                            <circle
                              key={`pt-${series.label}-${c.pt.element.number}`}
                              cx={c.x}
                              cy={c.y}
                              r={isCurrent || isFocused ? 3.4 : 2.3}
                              fill={isCurrent ? '#0f172a' : series.color}
                              stroke="#ffffff"
                              strokeWidth={0.9}
                            />
                          );
                        })}
                      </g>
                    );
                  }
                )}

                {/* X-axis tick labels + invisible interactive hit columns */}
                {comparisonSeries.points.map((pt, idx) => {
                  const count = comparisonSeries.points.length;
                  const x =
                    count <= 1
                      ? padL + plotW / 2
                      : padL + 10 + (idx / (count - 1)) * (plotW - 20);
                  const stepW = count <= 1 ? plotW : (plotW - 20) / (count - 1);
                  const isCurrent = pt.element.number === element.number;
                  const isFocused = pt.element.number === focusedPoint?.element.number;

                  // Keep dense 18-element period axes readable without collisions
                  const showLabel =
                    count <= 9 ||
                    isCurrent ||
                    isFocused ||
                    idx === 0 ||
                    idx === count - 1 ||
                    idx % 3 === 0;

                  return (
                    <g key={`x-${pt.element.number}`}>
                      {showLabel && (
                        <text
                          x={x}
                          y={svgH - 7}
                          textAnchor="middle"
                          fontSize={isCurrent || isFocused ? '8.5' : '7.5'}
                          fontWeight={isCurrent || isFocused ? '700' : '500'}
                          fontFamily="var(--font-mono)"
                          fill={
                            isCurrent
                              ? '#0f172a'
                              : isFocused
                                ? '#2563eb'
                                : '#64748b'
                          }
                        >
                          {pt.element.symbol}
                        </text>
                      )}
                      <rect
                        x={x - Math.max(6, stepW / 2)}
                        y={padT}
                        width={Math.max(12, stepW)}
                        height={plotH + 16}
                        fill="transparent"
                        className="cursor-pointer"
                        role="button"
                        tabIndex={0}
                        aria-label={`Inspect ${pt.element.name} (${pt.element.symbol}), Group ${pt.element.group ?? 'f-series'}`}
                        onMouseEnter={() => setHoveredSymbol(pt.element.symbol)}
                        onFocus={() => setHoveredSymbol(pt.element.symbol)}
                        onClick={() => onSelectElement(pt.element)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onSelectElement(pt.element);
                          }
                        }}
                      />
                    </g>
                  );
                })}
              </>
            ) : (
              <>
                {/* Successive Ionization Bar + Step Trend for Active Element */}
                {(() => {
                  const count = potentialsEv.length;
                  const slotW = plotW / Math.max(1, count);
                  const barW = Math.min(26, Math.max(12, slotW * 0.56));
                  const linePts: string[] = [];

                  return (
                    <>
                      {/* Valence -> Core Shell Jump Divider */}
                      {coreJump && (() => {
                        const boundaryX = padL + coreJump.valenceElectrons * slotW;
                        const alignEnd = boundaryX > padL + plotW * 0.72;
                        return (
                          <g>
                            <line
                              x1={boundaryX}
                              y1={padT + 2}
                              x2={boundaryX}
                              y2={padT + plotH}
                              stroke="#d97706"
                              strokeDasharray="3 2"
                              strokeWidth={1.1}
                            />
                            <text
                              x={alignEnd ? boundaryX - 4 : boundaryX + 3}
                              y={padT + 9}
                              textAnchor={alignEnd ? 'end' : 'start'}
                              fontSize="7"
                              fontWeight="700"
                              fontFamily="var(--font-mono)"
                              fill="#b45309"
                            >
                              Core shell
                            </text>
                          </g>
                        );
                      })()}

                      {potentialsEv.map((ev, idx) => {
                        const cx = padL + (idx + 0.5) * slotW;
                        const y = toY(convertIonizationEnergy(ev, unit));
                        const h = Math.max(3, padT + plotH - y);
                        const isCore =
                          coreJump !== null && idx + 1 >= coreJump.jumpOrder;
                        linePts.push(
                          `${idx === 0 ? 'M' : 'L'} ${cx.toFixed(1)} ${y.toFixed(1)}`
                        );

                        return (
                          <g key={`succ-bar-${idx}`}>
                            <rect
                              x={cx - barW / 2}
                              y={y}
                              width={barW}
                              height={h}
                              rx={2.5}
                              fill={isCore ? '#d97706' : '#2563eb'}
                              fillOpacity={isCore ? 0.85 : 0.82}
                            />
                            <text
                              x={cx}
                              y={svgH - 7}
                              textAnchor="middle"
                              fontSize="8"
                              fontWeight="600"
                              fontFamily="var(--font-mono)"
                              fill="#475569"
                            >
                              {getIonOrderLabel(idx)}
                            </text>
                          </g>
                        );
                      })}

                      {linePts.length > 1 && (
                        <path
                          d={linePts.join(' ')}
                          fill="none"
                          stroke="#0f172a"
                          strokeOpacity={0.35}
                          strokeWidth={1.1}
                          strokeDasharray="2 2"
                        />
                      )}
                    </>
                  );
                })()}
              </>
            )}
          </svg>
        )}
      </div>

      {/* Focused Point / Active Element Telemetry Strip */}
      {effectiveMode !== 'successive' && focusedPoint && (
        <div
          data-testid="ionization-focus-card"
          className="rounded-xl border border-slate-200/80 bg-white px-3 py-2 flex items-center justify-between gap-2"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
              <span>{focusedPoint.element.name}</span>
              <span className="font-mono text-slate-500">
                ({focusedPoint.element.symbol})
              </span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="text-[11px] font-mono font-normal text-slate-500">
                {focusedPoint.element.group
                  ? `Group ${focusedPoint.element.group}`
                  : 'f-series'}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] font-mono tabular-nums text-slate-600 mt-0.5">
              <span>
                IE₁:{' '}
                <strong className="text-slate-900">
                  {formatIonizationEnergy(focusedPoint.potentialsEv[0], unit)}
                </strong>
              </span>
              <span>
                IE₂:{' '}
                <strong className="text-slate-900">
                  {formatIonizationEnergy(focusedPoint.potentialsEv[1], unit)}
                </strong>
              </span>
              <span>
                IE₃:{' '}
                <strong className="text-slate-900">
                  {formatIonizationEnergy(focusedPoint.potentialsEv[2], unit)}
                </strong>
              </span>
            </div>
          </div>

          {focusedPoint.element.number !== element.number && (
            <button
              type="button"
              onClick={() => onSelectElement(focusedPoint.element)}
              className="px-2 py-1 text-[11px] font-medium rounded-lg border border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
            >
              Inspect {focusedPoint.element.symbol}
            </button>
          )}
        </div>
      )}

      {/* Successive Ionization Potentials Table */}
      <div className="flex-1 min-h-[110px] max-h-[175px] overflow-y-auto border border-slate-200/80 rounded-xl bg-white divide-y divide-slate-100">
        {potentialsEv.length === 0 ? (
          <div className="px-3 py-5 text-center text-xs text-slate-500">
            No measured ionization energies recorded for {element.name}.
          </div>
        ) : (
          potentialsEv.map((ev, idx) => {
            const prev = idx > 0 ? potentialsEv[idx - 1] : null;
            const ratio = prev && prev > 0 ? ev / prev : null;
            const isCoreJump = coreJump?.jumpOrder === idx + 1;

            return (
              <div
                key={`ie-row-${idx}`}
                className={`px-3 py-1.5 flex items-center justify-between gap-2 ${
                  isCoreJump ? 'bg-amber-50/70' : ''
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-xs font-mono font-semibold text-slate-900 w-7 shrink-0">
                    {getIonOrderLabel(idx)}
                  </span>
                  <span className="text-[11px] font-mono text-slate-600 truncate">
                    {getIonTransitionLabel(element.symbol, idx)}
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0 font-mono tabular-nums">
                  {ratio !== null && (
                    <span
                      className={`text-[10.5px] ${
                        isCoreJump
                          ? 'text-amber-700 font-semibold'
                          : 'text-slate-400'
                      }`}
                    >
                      ×{ratio.toFixed(1)}
                      {isCoreJump ? ' core' : ''}
                    </span>
                  )}
                  <span className="text-xs font-semibold text-slate-900 min-w-[68px] text-right">
                    {formatIonizationEnergy(ev, unit)}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer note */}
      <p className="text-[10.5px] text-slate-500 leading-snug pt-0.5">
        <span className="font-semibold text-slate-600">Source:</span>{' '}
        {formatIonizationSourceLabel(profile?.status ?? 'unmeasured')} ·{' '}
        {effectiveMode === 'successive'
          ? 'Core-shell boundary highlighted in amber'
          : 'Click any point to inspect element'}
      </p>
    </div>
  );
}
