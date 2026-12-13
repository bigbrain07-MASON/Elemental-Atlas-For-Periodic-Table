import { useEffect, useMemo, useState } from 'react';
import type { ChemicalElement } from '../data/elements';
import { ELEMENT_SPECTRA, type SpectralLine } from '../data/spectra';
import {
  computeLinePositionPercent,
  filterSpectralLines,
  formatSpectralSourceLabel,
  getAxisBounds,
  getSpectralBand,
  getSpectrumGradientStops,
  getStrongestSpectralLine,
  type SpectralRangeMode,
  type SpectrumViewMode,
  wavelengthToPhotonEnergyEv,
  wavelengthToRgb,
} from '../utils/spectra';

interface SpectrumExplorerProps {
  element: ChemicalElement;
}

export function SpectrumExplorer({ element }: SpectrumExplorerProps) {
  const profile = ELEMENT_SPECTRA[element.number];
  const [viewMode, setViewMode] = useState<SpectrumViewMode>('emission');
  const [rangeMode, setRangeMode] = useState<SpectralRangeMode>('visible');

  const visibleLines = useMemo(() => {
    if (!profile) return [];
    return filterSpectralLines(profile.lines, rangeMode);
  }, [profile, rangeMode]);

  const peakLine = useMemo(
    () => getStrongestSpectralLine(visibleLines) ?? visibleLines[0] ?? null,
    [visibleLines]
  );

  const [selectedWavelength, setSelectedWavelength] = useState<number | null>(
    peakLine?.wavelengthNm ?? null
  );

  // When element or range changes, snap selection to the strongest line in range
  useEffect(() => {
    setSelectedWavelength(peakLine?.wavelengthNm ?? null);
  }, [element.number, rangeMode, peakLine?.wavelengthNm]);

  const { minNm, maxNm, ticks } = getAxisBounds(rangeMode);
  const gradientStops = useMemo(
    () => getSpectrumGradientStops(minNm, maxNm),
    [minNm, maxNm]
  );

  if (!profile) {
    return (
      <p className="text-xs text-slate-500 py-4">
        Emission spectrum data unavailable for {element.name}.
      </p>
    );
  }

  const selectedLine: SpectralLine | null =
    visibleLines.find((l) => l.wavelengthNm === selectedWavelength) ?? peakLine;

  const selectedBand = selectedLine
    ? getSpectralBand(selectedLine.wavelengthNm)
    : null;
  const selectedRgb = selectedLine
    ? wavelengthToRgb(selectedLine.wavelengthNm)
    : null;
  const selectedEnergyEv = selectedLine
    ? wavelengthToPhotonEnergyEv(selectedLine.wavelengthNm)
    : null;

  const gradientId = `spectrum-cont-${element.number}-${rangeMode}`;
  const visibleLeftPct = computeLinePositionPercent(380, minNm, maxNm);
  const visibleRightPct = computeLinePositionPercent(750, minNm, maxNm);

  return (
    <div
      data-testid="spectrum-explorer"
      className="flex flex-col gap-2 min-h-0 flex-1"
    >
      {/* Top Status & Controls Row */}
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <p
          data-testid="spectrum-summary"
          className="text-[11.5px] text-slate-600 font-medium"
        >
          <span className="font-mono tabular-nums text-slate-900 font-semibold">
            {visibleLines.length}
          </span>{' '}
          {visibleLines.length === 1 ? 'line' : 'lines'}
          <span aria-hidden="true"> · </span>
          <span>{formatSpectralSourceLabel(profile.status)}</span>
        </p>

        <div className="flex items-center gap-1">
          <div
            role="group"
            aria-label="Spectrum display mode"
            className="inline-flex items-center p-0.5 bg-slate-100 rounded-md border border-slate-200/70"
          >
            {(['emission', 'absorption'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                aria-pressed={viewMode === mode}
                onClick={() => setViewMode(mode)}
                className={`px-1.5 py-0.5 text-[10.5px] font-medium rounded transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                  viewMode === mode
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {mode === 'emission' ? 'Emission' : 'Absorption'}
              </button>
            ))}
          </div>

          <div
            role="group"
            aria-label="Wavelength range"
            className="inline-flex items-center p-0.5 bg-slate-100 rounded-md border border-slate-200/70"
          >
            {(['visible', 'extended'] as const).map((range) => (
              <button
                key={range}
                type="button"
                aria-pressed={rangeMode === range}
                onClick={() => setRangeMode(range)}
                className={`px-1.5 py-0.5 text-[10.5px] font-medium rounded transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                  rangeMode === range
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {range === 'visible' ? 'Visible' : 'UV–IR'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Optical Spectrometer Chamber */}
      <div className="rounded-xl border border-slate-300/90 bg-[#07090E] p-2 pb-1.5 shadow-xs">
        <div className="relative">
          <svg
            viewBox="0 0 320 72"
            role="img"
            aria-label={`${viewMode === 'emission' ? 'Atomic emission' : 'Atomic absorption'} spectrum for ${element.name} across ${minNm} to ${maxNm} nanometers`}
            data-testid="spectrometer-svg"
            className="w-full h-[68px] block select-none overflow-visible"
          >
            <defs>
              <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
                {gradientStops.map((stop) => (
                  <stop
                    key={`${stop.offset}-${stop.color}`}
                    offset={stop.offset}
                    stopColor={stop.color}
                  />
                ))}
              </linearGradient>
            </defs>

            {/* Chamber backdrop */}
            <rect
              x={0}
              y={8}
              width={320}
              height={54}
              rx={4}
              fill={viewMode === 'absorption' ? `url(#${gradientId})` : '#07090E'}
            />

            {/* Subtle top reference color band in Emission mode */}
            {viewMode === 'emission' && (
              <rect
                x={0}
                y={8}
                width={320}
                height={4}
                rx={2}
                fill={`url(#${gradientId})`}
                opacity={0.78}
              />
            )}

            {/* Visible range brackets when viewing UV-IR */}
            {rangeMode === 'extended' && (
              <>
                <line
                  x1={(visibleLeftPct / 100) * 320}
                  y1={8}
                  x2={(visibleLeftPct / 100) * 320}
                  y2={62}
                  stroke="#94a3b8"
                  strokeOpacity={0.3}
                  strokeDasharray="2 2"
                  strokeWidth={0.8}
                />
                <line
                  x1={(visibleRightPct / 100) * 320}
                  y1={8}
                  x2={(visibleRightPct / 100) * 320}
                  y2={62}
                  stroke="#94a3b8"
                  strokeOpacity={0.3}
                  strokeDasharray="2 2"
                  strokeWidth={0.8}
                />
              </>
            )}

            {/* Calibration grid ticks */}
            {ticks.map((tickNm) => {
              const x = (computeLinePositionPercent(tickNm, minNm, maxNm) / 100) * 320;
              return (
                <line
                  key={`grid-${tickNm}`}
                  x1={x}
                  y1={12}
                  x2={x}
                  y2={62}
                  stroke={viewMode === 'absorption' ? '#0f172a' : '#334155'}
                  strokeOpacity={viewMode === 'absorption' ? 0.18 : 0.35}
                  strokeWidth={0.6}
                />
              );
            })}

            {/* Spectral lines */}
            {visibleLines.map((line) => {
              const x =
                (computeLinePositionPercent(line.wavelengthNm, minNm, maxNm) / 100) *
                320;
              const isSelected = selectedLine?.wavelengthNm === line.wavelengthNm;
              const rgb = wavelengthToRgb(line.wavelengthNm);
              const opacity = 0.45 + (line.intensity / 100) * 0.55;
              const lineWidth = isSelected
                ? 2.6
                : 1.1 + (line.intensity / 100) * 1.1;

              return (
                <g
                  key={`line-${line.wavelengthNm}`}
                  onClick={() => setSelectedWavelength(line.wavelengthNm)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedWavelength(line.wavelengthNm);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`Inspect ${line.wavelengthNm.toFixed(1)} nanometer spectral line, ${getSpectralBand(line.wavelengthNm)}, intensity ${line.intensity}%`}
                  className="cursor-pointer focus:outline-none"
                >
                  {/* Selection indicator triangle above line */}
                  {isSelected && (
                    <polygon
                      points={`${x - 3.5},1 ${x + 3.5},1 ${x},6`}
                      fill="#ffffff"
                    />
                  )}

                  {/* Subtle optical glow on emission lines */}
                  {viewMode === 'emission' && (
                    <line
                      x1={x}
                      y1={13}
                      x2={x}
                      y2={61}
                      stroke={rgb.css}
                      strokeWidth={isSelected ? 6 : 3.5}
                      strokeOpacity={isSelected ? 0.42 : opacity * 0.28}
                    />
                  )}

                  {/* Crisp spectral line */}
                  <line
                    x1={x}
                    y1={12}
                    x2={x}
                    y2={62}
                    stroke={viewMode === 'absorption' ? '#05070B' : rgb.css}
                    strokeWidth={lineWidth}
                    strokeOpacity={viewMode === 'absorption' ? 0.92 : opacity}
                  />

                  {/* White core filament on selected line for unmistakable lock */}
                  {isSelected && (
                    <line
                      x1={x}
                      y1={12}
                      x2={x}
                      y2={62}
                      stroke={viewMode === 'absorption' ? '#f8fafc' : '#ffffff'}
                      strokeOpacity={viewMode === 'absorption' ? 0.85 : 0.72}
                      strokeWidth={0.8}
                      strokeDasharray={viewMode === 'absorption' ? '2 2' : undefined}
                    />
                  )}

                  {/* Wide invisible hit target for easy click/tap selection */}
                  <rect
                    x={x - 5}
                    y={6}
                    width={10}
                    height={58}
                    fill="transparent"
                  />
                </g>
              );
            })}
          </svg>

          {/* Calibrated Wavelength Scale Ruler */}
          <div className="relative h-4 mt-0.5 select-none">
            {ticks.map((tickNm) => {
              const pct = computeLinePositionPercent(tickNm, minNm, maxNm);
              return (
                <span
                  key={`tick-${tickNm}`}
                  style={{ left: `${pct}%` }}
                  className="absolute top-0 -translate-x-1/2 text-[9.5px] font-mono tabular-nums text-slate-400"
                >
                  {tickNm}
                </span>
              );
            })}
            <span className="absolute right-0 top-0 text-[9px] font-mono text-slate-500">
              nm
            </span>
          </div>
        </div>
      </div>

      {visibleLines.length === 0 ? (
        <div
          data-testid="spectrum-empty-state"
          className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-3 py-5 text-center flex flex-col items-center gap-2"
        >
          <p className="text-xs text-slate-600">
            No strong visible-band lines (380–750 nm) for {element.name}; primary lines lie in the ultraviolet or near-infrared.
          </p>
          <button
            type="button"
            onClick={() => setRangeMode('extended')}
            className="px-2.5 py-1 text-xs font-medium rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
          >
            Switch to UV–IR (190–930 nm)
          </button>
        </div>
      ) : (
        <>
          {/* Selected Line Precision Readout */}
          {selectedLine && selectedRgb && selectedEnergyEv !== null && (
            <div
              data-testid="selected-spectral-line-card"
              className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="w-2.5 h-8 rounded-full shrink-0 border border-slate-300/60"
                  style={{ backgroundColor: selectedRgb.css }}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <div className="flex items-baseline gap-1.5">
                    <span
                      data-testid="selected-line-wavelength"
                      className="text-base font-mono tabular-nums font-bold text-slate-900"
                    >
                      {selectedLine.wavelengthNm.toFixed(1)}
                    </span>
                    <span className="text-[11px] font-mono text-slate-500">
                      nm
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span className="text-xs font-mono tabular-nums font-semibold text-slate-700">
                      {selectedEnergyEv.toFixed(3)} eV
                    </span>
                  </div>
                  <p
                    className="text-[11px] text-slate-600 truncate"
                    title={selectedLine.transition ?? profile.flameOrDischargeNote}
                  >
                    {selectedLine.transition ?? profile.flameOrDischargeNote}
                  </p>
                </div>
              </div>

              <div className="text-right shrink-0">
                <div className="text-xs font-semibold text-slate-900">
                  {selectedBand}
                </div>
                <div className="text-[11px] font-mono tabular-nums text-slate-500">
                  Rel. {selectedLine.intensity}%
                </div>
              </div>
            </div>
          )}

          {/* Characteristic Spectral Lines List */}
          <div className="flex-1 min-h-[150px] max-h-[245px] overflow-y-auto border border-slate-200/80 rounded-xl bg-white divide-y divide-slate-100">
            {visibleLines.map((line) => {
              const rgb = wavelengthToRgb(line.wavelengthNm);
              const band = getSpectralBand(line.wavelengthNm);
              const energyEv = wavelengthToPhotonEnergyEv(line.wavelengthNm);
              const isSelected = selectedLine?.wavelengthNm === line.wavelengthNm;

              return (
                <button
                  key={`row-${line.wavelengthNm}`}
                  type="button"
                  onClick={() => setSelectedWavelength(line.wavelengthNm)}
                  aria-pressed={isSelected}
                  className={`w-full px-2.5 py-1.5 flex items-center justify-between gap-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-slate-900 ${
                    isSelected ? 'bg-slate-100/90' : 'hover:bg-slate-50/80'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2 h-4 rounded-sm shrink-0 border border-slate-300/50"
                      style={{ backgroundColor: rgb.css }}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-[12px] font-mono tabular-nums font-semibold text-slate-900">
                          {line.wavelengthNm.toFixed(1)} nm
                        </span>
                        <span className="text-[10.5px] text-slate-500">
                          {band}
                        </span>
                      </div>
                      {line.transition && (
                        <div className="text-[10.5px] text-slate-500 truncate max-w-[175px]">
                          {line.transition}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10.5px] font-mono tabular-nums text-slate-500 hidden sm:inline">
                      {energyEv.toFixed(2)} eV
                    </span>
                    <div className="w-12 flex items-center gap-1 justify-end">
                      <div className="w-7 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${line.intensity}%`,
                            backgroundColor: rgb.css,
                          }}
                        />
                      </div>
                      <span className="text-[10.5px] font-mono tabular-nums text-slate-700 w-7 text-right">
                        {line.intensity}%
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </>
      )}

      {/* Quiet Signature Flame / Discharge Note */}
      <p className="text-[10.5px] text-slate-500 leading-snug pt-0.5">
        <span className="font-semibold text-slate-600">Signature:</span>{' '}
        {profile.flameOrDischargeNote}
      </p>
    </div>
  );
}
