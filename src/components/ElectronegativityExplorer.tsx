import { useEffect, useMemo, useState } from 'react';
import { ELEMENT_ELECTRONEGATIVITY } from '../data/electronegativity';
import { ELEMENTS, type ChemicalElement } from '../data/elements';
import {
  analyzeBondPolarity,
  computeScaleSpread,
  formatElectronegativityStatusLabel,
  getBestReferenceChi,
  getGroupElectronegativitySeries,
  getPeriodElectronegativitySeries,
  getScaleAlignedValue,
  type ElectronegativityScaleId,
  type ElectronegativityViewMode,
} from '../utils/electronegativity';

interface ElectronegativityExplorerProps {
  element: ChemicalElement;
  onSelectElement: (element: ChemicalElement) => void;
}

interface ScaleConfig {
  id: ElectronegativityScaleId;
  label: string;
  shortLabel: string;
  basis: string;
  color: string;
  dash: string | undefined;
}

const SCALE_CONFIGS: readonly ScaleConfig[] = [
  {
    id: 'pauling',
    label: 'Pauling',
    shortLabel: 'Pauling',
    basis: 'Bond enthalpy (χₚ)',
    color: '#2563eb', // Cobalt blue
    dash: undefined,
  },
  {
    id: 'mulliken',
    label: 'Mulliken',
    shortLabel: 'Mulliken',
    basis: '(IE₁ + EA) / 2',
    color: '#d97706', // Telemetry amber
    dash: '4 2',
  },
  {
    id: 'allredRochow',
    label: 'Allred–Rochow',
    shortLabel: 'Allred–R.',
    basis: 'Electrostatic Z_eff / r²',
    color: '#0d9488', // Calibrated teal
    dash: '2 2',
  },
] as const;

const PARTNER_SYMBOLS = ['H', 'C', 'N', 'O', 'F', 'Cl', 'Na'] as const;
const MAX_SCALE_AXIS = 4.5;

export function ElectronegativityExplorer({
  element,
  onSelectElement,
}: ElectronegativityExplorerProps) {
  const [viewMode, setViewMode] = useState<ElectronegativityViewMode>('period');
  const [activeScales, setActiveScales] = useState<ElectronegativityScaleId[]>([
    'pauling',
    'mulliken',
    'allredRochow',
  ]);
  const [hoveredNumber, setHoveredNumber] = useState<number | null>(null);
  const [partnerSymbol, setPartnerSymbol] = useState<string>('H');

  const profile = ELEMENT_ELECTRONEGATIVITY[element.number];
  const spread = useMemo(() => computeScaleSpread(profile), [profile]);

  const effectiveMode: ElectronegativityViewMode =
    viewMode === 'group' && element.group === null ? 'period' : viewMode;

  const series = useMemo(() => {
    if (effectiveMode === 'group') {
      return getGroupElectronegativitySeries(ELEMENTS, element);
    }
    return getPeriodElectronegativitySeries(ELEMENTS, element);
  }, [effectiveMode, element]);

  // Pick sensible default partner different from the active element when switching into Bond mode
  useEffect(() => {
    setHoveredNumber(null);
    if (element.symbol === partnerSymbol) {
      setPartnerSymbol(element.symbol === 'H' ? 'Cl' : 'H');
    }
  }, [element.number, element.symbol, partnerSymbol]);

  const toggleScale = (scaleId: ElectronegativityScaleId) => {
    setActiveScales((prev) => {
      if (prev.includes(scaleId)) {
        if (prev.length === 1) return prev;
        return prev.filter((id) => id !== scaleId);
      }
      return [...prev, scaleId];
    });
  };

  const focusedPoint =
    series.points.find((p) => p.element.number === hoveredNumber) ??
    series.points.find((p) => p.element.number === element.number) ??
    series.points[0];

  // Partner lookup for Bond Δχ view
  const partnerElement =
    ELEMENTS.find((e) => e.symbol === partnerSymbol) ?? ELEMENTS[0];
  const partnerProfile = ELEMENT_ELECTRONEGATIVITY[partnerElement.number];
  const selfChi = getBestReferenceChi(profile);
  const partnerChi = getBestReferenceChi(partnerProfile);
  const bondAnalysis =
    selfChi && partnerChi
      ? analyzeBondPolarity(
          element,
          selfChi.value,
          partnerElement,
          partnerChi.value
        )
      : null;

  // SVG Geometry for Period / Group multi-scale trend chart
  const svgW = 320;
  const svgH = 144;
  const padL = 28;
  const padR = 10;
  const padT = 16;
  const padB = 22;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const yTicks = [0, 1.5, 3.0, 4.5];

  const toY = (val: number) => {
    const clamped = Math.max(0, Math.min(MAX_SCALE_AXIS, val));
    return padT + plotH - (clamped / MAX_SCALE_AXIS) * plotH;
  };

  // Break SVG path cleanly whenever a series contains null points (e.g. light noble gases)
  const buildSegments = (
    points: { x: number; y: number; pt: (typeof series.points)[number] }[] | (null | { x: number; y: number; pt: (typeof series.points)[number] })[]
  ) => {
    const segments: { x: number; y: number; pt: (typeof series.points)[number] }[][] = [];
    let current: { x: number; y: number; pt: (typeof series.points)[number] }[] = [];
    for (const item of points) {
      if (item === null) {
        if (current.length > 0) {
          segments.push(current);
          current = [];
        }
      } else {
        current.push(item);
      }
    }
    if (current.length > 0) segments.push(current);
    return segments;
  };

  return (
    <div
      data-testid="electronegativity-explorer"
      className="flex flex-col gap-2 min-h-0 flex-1"
    >
      {/* Top Mode & Alignment Context */}
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <div
          role="group"
          aria-label="Electronegativity comparison mode"
          className="inline-flex items-center p-0.5 bg-slate-100 rounded-md border border-slate-200/70"
        >
          <button
            type="button"
            aria-pressed={effectiveMode === 'period'}
            onClick={() => setViewMode('period')}
            className={`px-1.5 py-0.5 text-[10.5px] font-medium rounded transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
              effectiveMode === 'period'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Period {element.period}
          </button>
          <button
            type="button"
            disabled={element.group === null}
            aria-pressed={effectiveMode === 'group'}
            onClick={() => setViewMode('group')}
            className={`px-1.5 py-0.5 text-[10.5px] font-medium rounded transition-colors whitespace-nowrap shrink-0 disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
              effectiveMode === 'group'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Group {element.group ?? '—'}
          </button>
          <button
            type="button"
            aria-pressed={effectiveMode === 'bond'}
            onClick={() => setViewMode('bond')}
            className={`px-1.5 py-0.5 text-[10.5px] font-medium rounded transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
              effectiveMode === 'bond'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Bond Δχ
          </button>
        </div>

        {effectiveMode === 'bond' ? (
          <span className="text-[10.5px] font-mono text-slate-500 whitespace-nowrap shrink-0">
            Pauling-aligned Δχ
          </span>
        ) : spread ? (
          <span className="text-[10.5px] font-mono tabular-nums text-slate-500 whitespace-nowrap shrink-0">
            {element.symbol} spread:{' '}
            <strong className="text-slate-800">{spread.spread.toFixed(2)}</strong>
          </span>
        ) : (
          <span className="text-[10.5px] font-mono text-slate-500 whitespace-nowrap shrink-0">
            {formatElectronegativityStatusLabel(profile?.status ?? 'unmeasured')}
          </span>
        )}
      </div>

      {/* Interactive Chart or Bond Polarity Stage */}
      {effectiveMode !== 'bond' ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <span
              data-testid="electronegativity-series-title"
              className="text-[11px] font-medium text-slate-600 truncate"
            >
              {series.title}
            </span>

            <div
              role="group"
              aria-label="Toggle electronegativity scales"
              className="flex items-center gap-1 shrink-0"
            >
              {SCALE_CONFIGS.map((sc) => {
                const active = activeScales.includes(sc.id);
                return (
                  <button
                    key={sc.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleScale(sc.id)}
                    className={`inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-medium rounded border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                      active
                        ? 'bg-white text-slate-900 border-slate-300 shadow-xs'
                        : 'bg-slate-50 text-slate-400 border-slate-200/80 hover:text-slate-600'
                    }`}
                  >
                    <span
                      className="w-2 h-0.5 rounded-full inline-block"
                      style={{
                        backgroundColor: active ? sc.color : '#cbd5e1',
                      }}
                      aria-hidden="true"
                    />
                    <span>{sc.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200/90 bg-slate-50/60 p-2">
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              role="img"
              aria-label={`Comparative electronegativity chart across ${series.title}`}
              data-testid="electronegativity-chart-svg"
              className="w-full h-auto block select-none"
              onMouseLeave={() => setHoveredNumber(null)}
            >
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

              {/* Horizontal calibrated χ gridlines */}
              {yTicks.map((tickVal, idx) => {
                const y = toY(tickVal);
                return (
                  <g key={`y-${tickVal}`}>
                    <line
                      x1={padL}
                      y1={y}
                      x2={padL + plotW}
                      y2={y}
                      stroke="#e2e8f0"
                      strokeDasharray={idx === 0 ? undefined : '2 2'}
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
                      {tickVal.toFixed(1)}
                    </text>
                  </g>
                );
              })}

              {/* Axis label cleanly placed above top-left corner of plot box */}
              <text
                x={padL}
                y={10}
                textAnchor="start"
                fontSize="7.5"
                fontWeight="600"
                fontFamily="var(--font-mono)"
                fill="#64748b"
              >
                χ (Pauling-aligned)
              </text>

              {/* Crosshair for focused element */}
              {focusedPoint &&
                (() => {
                  const idx = series.points.findIndex(
                    (p) => p.element.number === focusedPoint.element.number
                  );
                  const count = series.points.length;
                  const x =
                    count <= 1
                      ? padL + plotW / 2
                      : padL + 10 + (idx / (count - 1)) * (plotW - 20);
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

              {/* Multi-scale polylines & markers */}
              {SCALE_CONFIGS.filter((sc) => activeScales.includes(sc.id)).map(
                (scale) => {
                  const count = series.points.length;
                  const mapped = series.points.map((pt, idx) => {
                    const val = getScaleAlignedValue(pt.profile, scale.id);
                    if (val === null) return null;
                    const x =
                      count <= 1
                        ? padL + plotW / 2
                        : padL + 10 + (idx / (count - 1)) * (plotW - 20);
                    return { x, y: toY(val), pt };
                  });

                  const segments = buildSegments(mapped);
                  const validPoints = mapped.filter(
                    (m): m is NonNullable<typeof m> => m !== null
                  );

                  return (
                    <g key={`curve-${scale.id}`}>
                      {segments.map((seg, segIdx) => {
                        if (seg.length < 2) return null;
                        const d = seg
                          .map(
                            (p, i) =>
                              `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`
                          )
                          .join(' ');
                        return (
                          <path
                            key={`seg-${scale.id}-${segIdx}`}
                            d={d}
                            fill="none"
                            stroke={scale.color}
                            strokeWidth={1.6}
                            strokeDasharray={scale.dash}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        );
                      })}

                      {validPoints.map((c) => {
                        const isCurrent = c.pt.element.number === element.number;
                        const isFocused =
                          c.pt.element.number === focusedPoint?.element.number;

                        if (scale.id === 'mulliken') {
                          const r = isCurrent || isFocused ? 3.1 : 2.1;
                          return (
                            <rect
                              key={`pt-${scale.id}-${c.pt.element.number}`}
                              x={c.x - r}
                              y={c.y - r}
                              width={r * 2}
                              height={r * 2}
                              rx={0.7}
                              fill={isCurrent ? '#0f172a' : scale.color}
                              stroke="#ffffff"
                              strokeWidth={0.85}
                            />
                          );
                        }

                        if (scale.id === 'allredRochow') {
                          const s = isCurrent || isFocused ? 3.6 : 2.5;
                          return (
                            <polygon
                              key={`pt-${scale.id}-${c.pt.element.number}`}
                              points={`${c.x},${c.y - s} ${c.x - s * 0.86},${c.y + s * 0.7} ${c.x + s * 0.86},${c.y + s * 0.7}`}
                              fill={isCurrent ? '#0f172a' : scale.color}
                              stroke="#ffffff"
                              strokeWidth={0.8}
                            />
                          );
                        }

                        return (
                          <circle
                            key={`pt-${scale.id}-${c.pt.element.number}`}
                            cx={c.x}
                            cy={c.y}
                            r={isCurrent || isFocused ? 3.4 : 2.3}
                            fill={isCurrent ? '#0f172a' : scale.color}
                            stroke="#ffffff"
                            strokeWidth={0.85}
                          />
                        );
                      })}
                    </g>
                  );
                }
              )}

              {/* X-axis element symbols & accessible interactive hit targets */}
              {series.points.map((pt, idx) => {
                const count = series.points.length;
                const x =
                  count <= 1
                    ? padL + plotW / 2
                    : padL + 10 + (idx / (count - 1)) * (plotW - 20);
                const stepW = count <= 1 ? plotW : (plotW - 20) / (count - 1);
                const isCurrent = pt.element.number === element.number;
                const isFocused =
                  pt.element.number === focusedPoint?.element.number;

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
                      aria-label={`Inspect ${pt.element.name} (${pt.element.symbol}) electronegativity`}
                      onMouseEnter={() => setHoveredNumber(pt.element.number)}
                      onFocus={() => setHoveredNumber(pt.element.number)}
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
            </svg>

            {/* Focused element hover readout inside chart card */}
            {focusedPoint && (
              <div className="mt-1.5 pt-1.5 border-t border-slate-200/80 flex items-center justify-between gap-2 text-[11px]">
                <span className="font-semibold text-slate-800 truncate">
                  {focusedPoint.element.name} ({focusedPoint.element.symbol})
                </span>
                <span className="font-mono tabular-nums text-slate-600 whitespace-nowrap shrink-0">
                  P:{' '}
                  <strong className="text-slate-900">
                    {focusedPoint.profile.pauling?.toFixed(2) ?? '—'}
                  </strong>{' '}
                  · M:{' '}
                  <strong className="text-slate-900">
                    {focusedPoint.profile.mullikenPaulingEq?.toFixed(2) ?? '—'}
                  </strong>{' '}
                  · AR:{' '}
                  <strong className="text-slate-900">
                    {focusedPoint.profile.allredRochow?.toFixed(2) ?? '—'}
                  </strong>
                </span>
              </div>
            )}
          </div>
        </>
      ) : (
        /* Bond Polarity Comparator Stage */
        <div
          data-testid="bond-polarity-panel"
          className="rounded-xl border border-slate-200/90 bg-slate-50/60 p-2.5 flex flex-col gap-2"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-slate-600">
              Pair {element.symbol} with partner:
            </span>
            <div
              role="group"
              aria-label="Select bond partner element"
              className="flex items-center gap-1"
            >
              {PARTNER_SYMBOLS.filter((s) => s !== element.symbol).map(
                (sym) => (
                  <button
                    key={sym}
                    type="button"
                    aria-pressed={partnerSymbol === sym}
                    onClick={() => setPartnerSymbol(sym)}
                    className={`px-1.5 py-0.5 text-[10.5px] font-mono font-semibold rounded border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                      partnerSymbol === sym
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {sym}
                  </button>
                )
              )}
            </div>
          </div>

          {bondAnalysis && selfChi && partnerChi ? (
            <>
              {/* SVG Ruler showing Δχ gap */}
              <svg
                viewBox="0 0 300 62"
                role="img"
                aria-label={`Electronegativity difference between ${element.symbol} and ${partnerElement.symbol}`}
                className="w-full h-auto block select-none bg-white rounded-lg border border-slate-200/80"
              >
                <line
                  x1={18}
                  y1={36}
                  x2={282}
                  y2={36}
                  stroke="#cbd5e1"
                  strokeWidth={2}
                  strokeLinecap="round"
                />
                {[0, 1, 2, 3, 4].map((t) => {
                  const tx = 18 + (t / 4.2) * 264;
                  return (
                    <g key={t}>
                      <line
                        x1={tx}
                        y1={33}
                        x2={tx}
                        y2={39}
                        stroke="#94a3b8"
                        strokeWidth={1}
                      />
                      <text
                        x={tx}
                        y={52}
                        textAnchor="middle"
                        fontSize="7.5"
                        fontFamily="var(--font-mono)"
                        fill="#64748b"
                      >
                        {t.toFixed(1)}
                      </text>
                    </g>
                  );
                })}
                {(() => {
                  const xA = 18 + (Math.min(4.2, selfChi.value) / 4.2) * 264;
                  const xB = 18 + (Math.min(4.2, partnerChi.value) / 4.2) * 264;
                  const xLeft = Math.min(xA, xB);
                  const xRight = Math.max(xA, xB);
                  const midX = Math.max(46, Math.min(254, (xLeft + xRight) / 2));
                  const closePair = Math.abs(xA - xB) < 38;
                  const aIsLeft = xA <= xB;

                  return (
                    <>
                      <line
                        x1={xLeft}
                        y1={36}
                        x2={xRight}
                        y2={36}
                        stroke="#2563eb"
                        strokeWidth={3.2}
                        strokeLinecap="round"
                      />
                      <text
                        x={midX}
                        y={13}
                        textAnchor="middle"
                        fontSize="8.5"
                        fontWeight="700"
                        fontFamily="var(--font-mono)"
                        fill="#1e293b"
                      >
                        Δχ = {bondAnalysis.deltaChi.toFixed(2)}
                      </text>
                      <circle
                        cx={xA}
                        cy={36}
                        r={5}
                        fill="#0f172a"
                        stroke="#ffffff"
                        strokeWidth={1.5}
                      />
                      <text
                        x={closePair ? xA + (aIsLeft ? -7 : 7) : xA}
                        y={26}
                        textAnchor={closePair ? (aIsLeft ? 'end' : 'start') : 'middle'}
                        fontSize="8"
                        fontWeight="700"
                        fontFamily="var(--font-mono)"
                        fill="#0f172a"
                      >
                        {element.symbol}
                      </text>
                      <circle
                        cx={xB}
                        cy={36}
                        r={5}
                        fill="#2563eb"
                        stroke="#ffffff"
                        strokeWidth={1.5}
                      />
                      <text
                        x={closePair ? xB + (aIsLeft ? 7 : -7) : xB}
                        y={26}
                        textAnchor={closePair ? (aIsLeft ? 'start' : 'end') : 'middle'}
                        fontSize="8"
                        fontWeight="700"
                        fontFamily="var(--font-mono)"
                        fill="#2563eb"
                      >
                        {partnerElement.symbol}
                      </text>
                    </>
                  );
                })()}
              </svg>

              <div className="grid grid-cols-3 gap-2 text-[11px] bg-white rounded-lg border border-slate-200/80 px-2.5 py-1.5">
                <div className="min-w-0">
                  <div className="text-[10px] text-slate-500">Bond Class</div>
                  <div
                    data-testid="bond-character-value"
                    className="font-semibold text-slate-900 truncate"
                  >
                    {bondAnalysis.character}
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] text-slate-500">
                    Ionic Character
                  </div>
                  <div className="font-mono tabular-nums font-semibold text-slate-900">
                    {bondAnalysis.percentIonic.toFixed(1)}%
                  </div>
                </div>
                <div className="min-w-0 text-right">
                  <div className="text-[10px] text-slate-500">Dipole Pull</div>
                  <div className="font-mono font-semibold text-slate-900">
                    {bondAnalysis.deltaChi < 0.05
                      ? 'Balanced'
                      : `δ⁻ ${bondAnalysis.higherElement.symbol}`}
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="py-6 px-3 text-center text-xs text-slate-500 bg-white rounded-lg border border-slate-200/80">
              {element.name} has no calibrated electronegativity value for bond
              polarity calculation.
            </div>
          )}
        </div>
      )}

      {/* Calibrated 3-Scale Side-by-Side Comparison Meters */}
      <div
        data-testid="electronegativity-scales-list"
        className="rounded-xl border border-slate-200/80 bg-white px-3 py-2 flex flex-col gap-2"
      >
        {SCALE_CONFIGS.map((sc) => {
          const alignedVal = getScaleAlignedValue(profile, sc.id);
          const pct =
            alignedVal !== null
              ? Math.max(4, Math.min(100, (alignedVal / 4.3) * 100))
              : 0;

          const extraReadout =
            sc.id === 'mulliken' && profile?.mullikenEv !== null
              ? `${profile.mullikenEv.toFixed(2)} eV`
              : sc.id === 'allredRochow' && profile?.covalentRadiusPm !== null
                ? `r=${profile.covalentRadiusPm} pm`
                : null;

          return (
            <div key={sc.id} className="flex flex-col gap-1">
              <div className="flex items-baseline justify-between gap-2">
                <div className="flex items-baseline gap-1.5 min-w-0">
                  <span className="text-[11.5px] font-semibold text-slate-900">
                    {sc.label}
                  </span>
                  <span className="text-[10px] text-slate-500 truncate">
                    {sc.id === 'allredRochow' ? (
                      <>
                        Electrostatic Z<sub>eff</sub> / r²
                      </>
                    ) : (
                      sc.basis
                    )}
                  </span>
                </div>

                <div
                  data-testid={`scale-value-${sc.id}`}
                  className="font-mono tabular-nums text-[11.5px] font-semibold text-slate-900 whitespace-nowrap shrink-0"
                >
                  {alignedVal !== null ? (
                    <>
                      <span>{alignedVal.toFixed(2)}</span>
                      {extraReadout && (
                        <span className="text-[10px] font-normal text-slate-500 ml-1.5">
                          ({extraReadout})
                        </span>
                      )}
                    </>
                  ) : (
                    <span className="text-slate-400 font-normal">
                      {profile?.status === 'noble-inert'
                        ? '— (inert)'
                        : '— (unmeasured)'}
                    </span>
                  )}
                </div>
              </div>

              <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                {alignedVal !== null && (
                  <div
                    className="h-full rounded-full transition-[width] duration-200"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: sc.color,
                    }}
                  />
                )}
              </div>
            </div>
          );
        })}

        {/* Underlying Mulliken / Covalent Inputs Strip */}
        <div className="pt-1 border-t border-slate-100 flex items-center justify-between gap-2 text-[10.5px] font-mono tabular-nums text-slate-500">
          <span>
            IE₁:{' '}
            <strong className="text-slate-800">
              {profile?.ionizationEnergyEv !== null &&
              profile?.ionizationEnergyEv !== undefined
                ? `${profile.ionizationEnergyEv.toFixed(2)} eV`
                : '—'}
            </strong>
          </span>
          <span>
            EA:{' '}
            <strong className="text-slate-800">
              {profile?.electronAffinityEv !== null &&
              profile?.electronAffinityEv !== undefined
                ? `${profile.electronAffinityEv.toFixed(2)} eV`
                : '—'}
            </strong>
          </span>
          <span>
            r<sub>cov</sub>:{' '}
            <strong className="text-slate-800">
              {profile?.covalentRadiusPm !== null &&
              profile?.covalentRadiusPm !== undefined
                ? `${profile.covalentRadiusPm} pm`
                : '—'}
            </strong>
          </span>
        </div>
      </div>

      {/* Scientific Note */}
      <p className="text-[10.5px] text-slate-500 leading-snug pt-0.5">
        <span className="font-semibold text-slate-600">Scale note:</span>{' '}
        {profile?.note}
      </p>
    </div>
  );
}
