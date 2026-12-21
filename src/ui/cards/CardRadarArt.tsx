export interface RadarAxisPoint {
  label: string;
  value: number;
}

interface CardRadarArtProps {
  axes: readonly RadarAxisPoint[];
  accentColor: string;
  jerseyNumber: number;
  showWatermark?: boolean;
}

export function CardRadarArt({
  axes,
  accentColor,
  jerseyNumber,
  showWatermark = true,
}: CardRadarArtProps) {
  const cx = 100;
  const cy = 76;
  const maxR = 50;

  const hexRing = (scale: number) =>
    Array.from({ length: 6 }, (_, i) => {
      const angle = (Math.PI / 180) * (60 * i - 90);
      return `${(cx + Math.cos(angle) * maxR * scale).toFixed(1)},${(
        cy +
        Math.sin(angle) * maxR * scale
      ).toFixed(1)}`;
    }).join(' ');

  const computedAxes = axes.slice(0, 6).map((axis, i) => {
    const angle = (Math.PI / 180) * (60 * i - 90);
    const ratio = Math.max(0.26, Math.min(1, axis.value / 100));
    const r = ratio * maxR;
    return {
      label: axis.label,
      x: cx + Math.cos(angle) * r,
      y: cy + Math.sin(angle) * r,
      spokeX: cx + Math.cos(angle) * maxR,
      spokeY: cy + Math.sin(angle) * maxR,
      labelX: cx + Math.cos(angle) * (maxR + 14.5),
      labelY: cy + Math.sin(angle) * (maxR + 14.5),
    };
  });

  const polygonPoints = computedAxes
    .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(' ');

  return (
    <div
      data-testid="card-art-radar"
      className="relative w-full h-full flex items-center justify-center"
    >
      {showWatermark ? (
        <span
          aria-hidden="true"
          className="font-display font-bold select-none pointer-events-none absolute"
          style={{
            fontSize: '86px',
            lineHeight: 1,
            color: '#0F172A',
            opacity: 0.045,
            letterSpacing: '-0.05em',
          }}
        >
          {jerseyNumber}
        </span>
      ) : null}

      <svg viewBox="0 0 200 152" className="relative z-10 w-full h-full max-h-[152px]">
        <polygon
          points={hexRing(1)}
          fill="rgba(255, 255, 255, 0.48)"
          stroke="#CBD5E1"
          strokeWidth="0.9"
        />
        <polygon
          points={hexRing(0.66)}
          fill="none"
          stroke="#CBD5E1"
          strokeWidth="0.7"
          strokeDasharray="2 2"
        />
        <polygon points={hexRing(0.33)} fill="none" stroke="#E2E8F0" strokeWidth="0.7" />

        {computedAxes.map((p) => (
          <line
            key={`spoke-${p.label}`}
            x1={cx}
            y1={cy}
            x2={p.spokeX.toFixed(1)}
            y2={p.spokeY.toFixed(1)}
            stroke="#E2E8F0"
            strokeWidth="0.8"
          />
        ))}

        <polygon
          points={polygonPoints}
          fill={accentColor}
          fillOpacity="0.16"
          stroke={accentColor}
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {computedAxes.map((p) => (
          <circle
            key={`node-${p.label}`}
            cx={p.x.toFixed(1)}
            cy={p.y.toFixed(1)}
            r="3"
            fill="#FFFFFF"
            stroke={accentColor}
            strokeWidth="1.8"
          />
        ))}

        {computedAxes.map((p) => (
          <text
            key={`lbl-${p.label}`}
            x={p.labelX.toFixed(1)}
            y={(p.labelY + 3).toFixed(1)}
            textAnchor="middle"
            fill="#64748B"
            fontSize="8.5"
            fontWeight="600"
            fontFamily="JetBrains Mono, monospace"
          >
            {p.label}
          </text>
        ))}
      </svg>
    </div>
  );
}
