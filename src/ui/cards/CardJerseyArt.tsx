import { useId } from 'react';

interface CardJerseyArtProps {
  lastName: string;
  jerseyNumber: number;
  primaryColor: string;
  secondaryColor: string;
  compact?: boolean;
}

export function CardJerseyArt({
  lastName,
  jerseyNumber,
  primaryColor,
  secondaryColor,
  compact = false,
}: CardJerseyArtProps) {
  const rawId = useId();
  const gradientId = `kit-grad-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const upperSurname = lastName.toLocaleUpperCase('cs-CZ');
  const displayName = upperSurname.length > 13 ? `${upperSurname.slice(0, 12)}.` : upperSurname;

  // Dynamic font-size scaling so long surnames stay neatly inside raglan shoulder seams
  const nameplateFontSize =
    displayName.length >= 11 ? 7.4 : displayName.length >= 9 ? 8.3 : 9.5;
  const nameplateSpacing = displayName.length >= 10 ? 1.1 : 1.6;

  return (
    <div
      data-testid="card-art-jersey"
      className="relative w-full h-full flex items-center justify-center"
    >
      <svg viewBox={compact ? '24 8 152 134' : '0 0 200 152'} className="w-full h-full max-h-[152px]">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="60%" stopColor="#F8FAFC" />
            <stop offset="100%" stopColor="#E2E8F0" />
          </linearGradient>
        </defs>

        {/* Floating soft ground shadow */}
        <ellipse cx="100" cy="142" rx="44" ry="5" fill="#0F172A" opacity="0.06" />

        {/* Architectural raglan back-of-jersey silhouette */}
        <path
          d="M74 14 Q100 22 126 14 L148 25 L172 68 L149 78 L137 52 L137 132 Q100 137 63 132 L63 52 L51 78 L28 68 L52 25 Z"
          fill={`url(#${gradientId})`}
          stroke="#CBD5E1"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />

        {/* Raglan shoulder yoke */}
        <path
          d="M74 14 Q100 22 126 14 L148 25 L157 41 Q100 35 43 41 L52 25 Z"
          fill={primaryColor}
          fillOpacity="0.14"
        />

        {/* Sleeve cuffs */}
        <path d="M32 62 L51 72 L49 78 L28 68 Z" fill={primaryColor} />
        <path d="M168 62 L149 72 L151 78 L172 68 Z" fill={primaryColor} />

        {/* Collar trim */}
        <path
          d="M78 15 Q100 24 122 15"
          fill="none"
          stroke={primaryColor}
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Twin hem stripes */}
        <path
          d="M63 116 Q100 120 137 116 L137 122 Q100 126 63 122 Z"
          fill={primaryColor}
        />
        <path
          d="M63 126 Q100 130 137 126 L137 129 Q100 133 63 129 Z"
          fill={secondaryColor}
        />

        {/* Surname nameplate (hidden in compact corner mini-jersey for crisp readability) */}
        {compact ? null : (
          <text
            x="100"
            y="54"
            textAnchor="middle"
            fill="#0F172A"
            fontSize={nameplateFontSize}
            fontWeight="700"
            letterSpacing={nameplateSpacing}
            fontFamily="Space Grotesk, Plus Jakarta Sans, sans-serif"
          >
            {displayName}
          </text>
        )}

        {/* Jersey back number */}
        <text
          x="100"
          y={compact ? '95' : '102'}
          textAnchor="middle"
          fill="#0F172A"
          fontSize={compact ? '54' : '45'}
          fontWeight="700"
          letterSpacing="-2"
          fontFamily="Space Grotesk, Plus Jakarta Sans, sans-serif"
        >
          {jerseyNumber}
        </text>
      </svg>
    </div>
  );
}
