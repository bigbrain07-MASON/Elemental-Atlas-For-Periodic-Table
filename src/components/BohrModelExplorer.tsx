import { Pause, Play, RotateCcw } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { ChemicalElement } from '../data/elements';
import {
  getShellBreakdowns,
  type OrbitalBoxState,
  type ShellBreakdown,
} from '../utils/periodic';

interface BohrModelExplorerProps {
  element: ChemicalElement;
  accentColor: string;
}

function renderOrbitalGlyph(state: OrbitalBoxState) {
  if (state === 'paired') {
    return (
      <span className="leading-none tracking-tighter text-[10px] font-mono text-slate-900">
        ↑↓
      </span>
    );
  }
  if (state === 'single') {
    return (
      <span className="leading-none text-[10px] font-mono text-slate-800">
        ↑
      </span>
    );
  }
  return <span className="sr-only">empty</span>;
}

export function BohrModelExplorer({
  element,
  accentColor,
}: BohrModelExplorerProps) {
  const shellBreakdowns = useMemo(() => getShellBreakdowns(element), [element]);
  const valenceShellNumber = shellBreakdowns.length;

  const [selectedShellN, setSelectedShellN] = useState<number>(valenceShellNumber);
  const [isAnimating, setIsAnimating] = useState<boolean>(true);
  const [showSubshellLabels, setShowSubshellLabels] = useState<boolean>(true);

  // Reset selected shell to the new element's valence shell when switching elements
  useEffect(() => {
    setSelectedShellN(element.shells.length);
  }, [element.number, element.shells.length]);

  const activeShell: ShellBreakdown =
    shellBreakdowns.find((s) => s.n === selectedShellN) ??
    shellBreakdowns[shellBreakdowns.length - 1];

  const valenceElectrons = element.shells[element.shells.length - 1] ?? 0;

  const size = 196;
  const center = size / 2;
  const minRadius = 25;
  const maxRadius = 86;
  const shellCount = shellBreakdowns.length;
  const electronDotRadius = shellCount >= 6 ? 2.4 : shellCount >= 4 ? 2.8 : 3.2;

  return (
    <div
      data-testid="bohr-model-explorer"
      className="flex flex-col gap-2 min-h-0 flex-1"
    >
      {/* Top Interactive Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-slate-600 font-medium">
          <span className="font-mono tabular-nums text-slate-900 font-semibold">
            {shellCount}
          </span>{' '}
          {shellCount === 1 ? 'shell' : 'shells'}
          <span aria-hidden="true"> · </span>
          <span className="font-mono tabular-nums text-slate-900 font-semibold">
            {valenceElectrons}
          </span>{' '}
          valence {valenceElectrons === 1 ? 'e⁻' : 'e⁻'}
        </p>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIsAnimating((prev) => !prev)}
            aria-pressed={isAnimating}
            aria-label={isAnimating ? 'Pause orbital rotation' : 'Animate orbital rotation'}
            className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded-md border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
          >
            {isAnimating ? (
              <>
                <Pause className="w-3 h-3" aria-hidden="true" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-3 h-3" aria-hidden="true" />
                <span>Orbit</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowSubshellLabels((prev) => !prev)}
            aria-pressed={showSubshellLabels}
            className={`px-2 py-0.5 text-[11px] font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
              showSubshellLabels
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            Labels
          </button>

          {selectedShellN !== valenceShellNumber && (
            <button
              type="button"
              onClick={() => setSelectedShellN(valenceShellNumber)}
              aria-label="Reset selection to valence shell"
              className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded-md border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              <span>Valence</span>
            </button>
          )}
        </div>
      </div>

      {/* Interactive Bohr SVG Stage */}
      <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl py-1.5 px-2 flex flex-col items-center justify-center relative">
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          role="img"
          aria-label={`Interactive Bohr model for ${element.name} (${element.symbol}) showing ${shellCount} electron shells`}
          className="max-w-full h-auto select-none"
        >
          {/* Ambient nucleus halo */}
          <circle
            cx={center}
            cy={center}
            r={20}
            fill={accentColor}
            fillOpacity={0.08}
          />

          {/* Shells (rendered outer-to-inner for clean hit targeting) */}
          {[...shellBreakdowns].reverse().map((shell) => {
            const radius =
              shellCount === 1
                ? (minRadius + maxRadius) * 0.45
                : minRadius +
                  ((shell.n - 1) / Math.max(1, shellCount - 1)) *
                    (maxRadius - minRadius);

            const isSelected = shell.n === activeShell.n;
            const durationSec = 16 + shell.n * 7;
            const direction = shell.n % 2 === 0 ? 'reverse' : 'normal';

            const electrons = Array.from(
              { length: shell.electronCount },
              (_, eIdx) => {
                const angle =
                  (eIdx / Math.max(1, shell.electronCount)) * Math.PI * 2 -
                  Math.PI / 2 +
                  shell.n * 0.35;
                return {
                  x: center + Math.cos(angle) * radius,
                  y: center + Math.sin(angle) * radius,
                };
              }
            );

            return (
              <g
                key={`bohr-shell-${shell.n}`}
                onClick={() => setSelectedShellN(shell.n)}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={`Select shell ${shell.n} (${shell.letter}) with ${shell.electronCount} electrons`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedShellN(shell.n);
                  }
                }}
              >
                {/* Invisible wider hit target for reliable pointer/tap selection */}
                <circle
                  cx={center}
                  cy={center}
                  r={radius}
                  fill="none"
                  stroke="transparent"
                  strokeWidth={12}
                />

                {/* Visible orbit track */}
                <circle
                  cx={center}
                  cy={center}
                  r={radius}
                  fill="none"
                  stroke={isSelected ? accentColor : '#cbd5e1'}
                  strokeOpacity={isSelected ? 0.9 : 0.65}
                  strokeWidth={isSelected ? 1.8 : 1}
                  strokeDasharray={shell.isValence && !isSelected ? '3 3' : undefined}
                />

                {/* Shell letter marker alternating top-left / top-right with crisp halo */}
                {showSubshellLabels && (() => {
                  const labelAngle =
                    shell.n % 2 === 1 ? -Math.PI * 0.76 : -Math.PI * 0.24;
                  const lx = center + Math.cos(labelAngle) * radius;
                  const ly = center + Math.sin(labelAngle) * radius;
                  return (
                    <text
                      x={lx}
                      y={ly}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize="8.5"
                      fontWeight={isSelected ? '700' : '600'}
                      fill={isSelected ? '#0f172a' : '#64748b'}
                      stroke="#f8fafc"
                      strokeWidth={3}
                      paintOrder="stroke"
                      fontFamily="var(--font-mono)"
                    >
                      {shell.letter}
                    </text>
                  );
                })()}

                {/* Orbiting electrons */}
                <g
                  style={{
                    transformOrigin: `${center}px ${center}px`,
                    animation: isAnimating
                      ? `orbit-spin ${durationSec}s linear infinite ${direction}`
                      : 'none',
                  }}
                >
                  {electrons.map((pos, eIdx) => (
                    <circle
                      key={`bohr-e-${shell.n}-${eIdx}`}
                      cx={pos.x}
                      cy={pos.y}
                      r={isSelected ? electronDotRadius + 0.6 : electronDotRadius}
                      fill={isSelected ? accentColor : '#64748b'}
                      fillOpacity={isSelected ? 1 : 0.45}
                      stroke="#ffffff"
                      strokeWidth={0.8}
                    />
                  ))}
                </g>
              </g>
            );
          })}

          {/* Nucleus */}
          <circle
            cx={center}
            cy={center}
            r={16}
            fill="#ffffff"
            stroke={accentColor}
            strokeWidth={1.8}
          />
          <circle
            cx={center}
            cy={center}
            r={16}
            fill={accentColor}
            fillOpacity={0.14}
          />
          <text
            x={center}
            y={center - 3}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="11"
            fontWeight="700"
            fill="#0f172a"
            fontFamily="var(--font-mono)"
          >
            {element.symbol}
          </text>
          <text
            x={center}
            y={center + 7.5}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="7.5"
            fontWeight="500"
            fill="#475569"
            fontFamily="var(--font-mono)"
          >
            {element.number}p⁺
          </text>
        </svg>
      </div>

      {/* Interactive Shell Selector Strip (n = 1..7) */}
      <div
        role="group"
        aria-label="Select principal energy shell"
        className="flex flex-wrap items-center gap-1"
      >
        {shellBreakdowns.map((shell) => {
          const isSelected = shell.n === activeShell.n;
          return (
            <button
              key={shell.n}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setSelectedShellN(shell.n)}
              className={`px-1.5 py-0.5 text-[10.5px] font-mono tabular-nums rounded-md border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                isSelected
                  ? 'bg-slate-900 text-white border-slate-900 font-semibold'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {shell.letter}·{shell.electronCount}
            </button>
          );
        })}
      </div>

      {/* Selected Shell Subshell & Hund's Rule Orbital Breakdown */}
      <div
        data-testid="bohr-shell-detail"
        className="flex-1 min-h-0 max-h-[155px] overflow-y-auto border border-slate-200/80 rounded-xl bg-white p-2.5 flex flex-col gap-2"
      >
        <div className="flex items-center justify-between gap-2 pb-1 border-b border-slate-100">
          <span className="text-xs font-semibold text-slate-900">
            Shell {activeShell.n} ({activeShell.letter})
            {activeShell.isValence ? ' · Valence' : ''}
          </span>
          <span className="text-[11px] font-mono tabular-nums text-slate-500">
            {activeShell.electronCount} / {activeShell.maxCapacity} e⁻
          </span>
        </div>

        {activeShell.subshells.length > 0 ? (
          <div className="flex flex-col gap-1.5">
            {activeShell.subshells.map((sub) => (
              <div
                key={sub.token}
                className="flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-xs font-mono font-semibold text-slate-900 w-9 shrink-0">
                    {sub.token}
                  </span>
                  <div
                    className="flex items-center gap-0.5 flex-wrap"
                    aria-label={`${sub.token} orbital boxes`}
                  >
                    {sub.boxes.map((boxState, bIdx) => (
                      <span
                        key={`${sub.token}-box-${bIdx}`}
                        className={`w-[16px] h-[16px] rounded-[3px] border flex items-center justify-center ${
                          boxState === 'empty'
                            ? 'border-slate-200 bg-slate-50/70'
                            : 'border-slate-300 bg-slate-50'
                        }`}
                      >
                        {renderOrbitalGlyph(boxState)}
                      </span>
                    ))}
                  </div>
                </div>
                <span className="text-[11px] font-mono tabular-nums text-slate-500 shrink-0">
                  {sub.count}/{sub.maxCount}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-500">
            Orbital subshell breakdown unavailable.
          </p>
        )}

        <p className="text-[11px] font-mono text-slate-500 pt-1 border-t border-slate-100 break-words">
          Config: <span className="text-slate-800 font-medium">{element.electronConfiguration}</span>
        </p>
      </div>
    </div>
  );
}
