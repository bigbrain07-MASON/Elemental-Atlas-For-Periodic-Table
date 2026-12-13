interface ElectronShellDiagramProps {
  symbol: string;
  shells: number[];
  accentColor: string;
}

export function ElectronShellDiagram({
  symbol,
  shells,
  accentColor,
}: ElectronShellDiagramProps) {
  const size = 104;
  const center = size / 2;
  const maxRadius = 46;
  const minRadius = 15;
  const shellCount = shells.length;
  const electronRadius = shellCount >= 6 ? 1.55 : shellCount >= 4 ? 1.9 : 2.3;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      role="img"
      aria-label={`Electron shell diagram for ${symbol} showing ${shells.join(', ')} electrons per shell`}
      className="shrink-0"
    >
      {/* Subtle ambient nucleus halo */}
      <circle
        cx={center}
        cy={center}
        r={14}
        fill={accentColor}
        fillOpacity={0.07}
      />

      {/* Concentric electron shells with gentle orbital motion */}
      <g className="electron-orbit-spin">
        {shells.map((electronCount, shellIdx) => {
          const radius =
            shellCount === 1
              ? (minRadius + maxRadius) / 2
              : minRadius +
                ((shellIdx + 1) / shellCount) * (maxRadius - minRadius);

          const electrons = Array.from({ length: electronCount }, (_, eIdx) => {
            const angle =
              (eIdx / electronCount) * Math.PI * 2 -
              Math.PI / 2 +
              shellIdx * 0.42;
            return {
              x: center + Math.cos(angle) * radius,
              y: center + Math.sin(angle) * radius,
            };
          });

          const trackOpacity = Math.max(0.45, 0.85 - shellIdx * 0.06);

          return (
            <g key={`shell-${shellIdx}`}>
              <circle
                cx={center}
                cy={center}
                r={radius}
                fill="none"
                stroke="#cbd5e1"
                strokeOpacity={trackOpacity}
                strokeWidth={1}
              />
              {electrons.map((pos, eIdx) => (
                <circle
                  key={`e-${shellIdx}-${eIdx}`}
                  cx={pos.x}
                  cy={pos.y}
                  r={electronRadius}
                  fill={accentColor}
                />
              ))}
            </g>
          );
        })}
      </g>

      {/* Nucleus */}
      <circle
        cx={center}
        cy={center}
        r={10.5}
        fill="#ffffff"
        stroke={accentColor}
        strokeWidth={1.6}
      />
      <circle
        cx={center}
        cy={center}
        r={10.5}
        fill={accentColor}
        fillOpacity={0.14}
      />
      <text
        x={center}
        y={center}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize="9.5"
        fontWeight="700"
        fill="#0f172a"
        fontFamily="var(--font-mono)"
      >
        {symbol}
      </text>
    </svg>
  );
}
