interface PotentialCapsulesProps {
  minLevel: 1 | 2 | 3 | 4 | 5;
  maxLevel?: 1 | 2 | 3 | 4 | 5;
  accentColor: string;
}

export function PotentialCapsules({
  minLevel,
  maxLevel = minLevel,
  accentColor,
}: PotentialCapsulesProps) {
  const safeMax = Math.max(minLevel, maxLevel);

  return (
    <span className="inline-flex items-center gap-0.5 align-middle" aria-hidden="true">
      {([1, 2, 3, 4, 5] as const).map((idx) => {
        const isGuaranteed = idx <= minLevel;
        const isProjected = !isGuaranteed && idx <= safeMax;
        return (
          <span
            key={idx}
            className="w-3 h-1 rounded-full transition-colors"
            style={{
              backgroundColor: isGuaranteed || isProjected ? accentColor : '#CBD5E1',
              opacity: isGuaranteed ? 1 : isProjected ? 0.35 : 1,
            }}
          />
        );
      })}
    </span>
  );
}
