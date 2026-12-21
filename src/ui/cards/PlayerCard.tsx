import { useRef, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import {
  GOALIE_ATTRIBUTE_GROUPS,
  SKATER_ATTRIBUTE_GROUPS,
  computeCardSummaryMetrics,
  computePlayerOvr,
  potentialCeilingToCapsules,
  resolveCardVisualSurface,
  resolveMaterialRarity,
} from '../../engine';
import type {
  CardVisualSurface,
  GoalieAttributes,
  Player,
  SkaterAttributes,
  TrainingFocus,
} from '../../engine';
import { getDictionary } from '../../i18n';
import type { CardArtMode, SupportedLanguage } from '../../i18n';
import { CardJerseyArt } from './CardJerseyArt';
import { CardRadarArt } from './CardRadarArt';
import { FlagBadge } from './FlagBadge';
import { PotentialCapsules } from './PotentialCapsules';

interface SurfaceVisualConfig {
  materialClass: string;
  accent: string;
  pillBg: string;
  pillText: string;
  sheenClass?: string;
}

const SURFACE_VISUALS: Record<CardVisualSurface, SurfaceVisualConfig> = {
  PROSPECT: {
    materialClass: 'mat-prospect',
    accent: '#0284C7',
    pillBg: 'rgba(2, 132, 199, 0.10)',
    pillText: '#0369A1',
  },
  STANDARD: {
    materialClass: 'mat-standard',
    accent: '#475569',
    pillBg: 'rgba(71, 85, 105, 0.10)',
    pillText: '#334155',
  },
  IMPACT: {
    materialClass: 'mat-impact',
    accent: '#2563EB',
    pillBg: 'rgba(37, 99, 235, 0.10)',
    pillText: '#1D4ED8',
  },
  ELITE: {
    materialClass: 'mat-elite',
    accent: '#CA8A04',
    pillBg: 'rgba(202, 138, 4, 0.12)',
    pillText: '#A16207',
    sheenClass: 'elite-sheen',
  },
  PLAYOFF_HERO: {
    materialClass: 'mat-hero',
    accent: '#E11D48',
    pillBg: 'rgba(225, 29, 72, 0.10)',
    pillText: '#BE123C',
    sheenClass: 'hero-sheen',
  },
  NATIONAL_CREST: {
    materialClass: 'mat-national',
    accent: '#1D4ED8',
    pillBg: 'rgba(29, 78, 216, 0.10)',
    pillText: '#1E40AF',
    sheenClass: 'hero-sheen',
  },
};

const SKATER_TRAINING_OPTIONS: readonly TrainingFocus[] = [
  'SKATING',
  'SHOOTING',
  'PASSING',
  'DEFENSE',
  'PHYSICAL',
  'IQ',
  'ROLE_RETRAIN',
];

const GOALIE_TRAINING_OPTIONS: readonly TrainingFocus[] = [
  'GOALIE_REFLEXES',
  'GOALIE_POSITIONING',
  'IQ',
  'ROLE_RETRAIN',
];

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const value =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  if ([r, g, b].some((n) => Number.isNaN(n))) {
    return `rgba(15, 23, 42, ${alpha})`;
  }
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function deriveClubCode(clubName: string): string {
  const stripped = clubName.replace(/[^a-zA-ZÀ-ž0-9]/g, '').toUpperCase();
  return stripped.slice(0, 3) || 'CLB';
}

function CardCornerCrest({
  code,
  primary,
  secondary,
  className = 'w-8 h-8',
}: {
  code: string;
  primary: string;
  secondary: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={`${className} shrink-0`}>
      <polygon
        points="16,2 29,8.5 27.5,23 16,30 4.5,23 3,8.5"
        fill={primary}
        stroke={secondary}
        strokeWidth="2"
      />
      <text
        x="16"
        y="19"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="7.5"
        fontWeight="700"
        letterSpacing="0.3"
        fontFamily="Space Grotesk, sans-serif"
      >
        {code}
      </text>
    </svg>
  );
}

export interface PlayerCardProps {
  player: Player;
  clubName: string;
  clubCode?: string;
  primaryColor?: string;
  secondaryColor?: string;
  language: SupportedLanguage;
  artMode: CardArtMode;
  flipped?: boolean;
  onFlipChange?: (flipped: boolean) => void;
  onTrainingFocusChange?: (playerId: string, focus: TrainingFocus) => void;
  className?: string;
}

export function PlayerCard({
  player,
  clubName,
  clubCode,
  primaryColor,
  secondaryColor = '#E2E8F0',
  language,
  artMode,
  flipped: controlledFlipped,
  onFlipChange,
  onTrainingFocusChange,
  className = 'h-[418px] max-w-[300px]',
}: PlayerCardProps) {
  const [internalFlipped, setInternalFlipped] = useState(false);
  const [activeGroupIdx, setActiveGroupIdx] = useState(0);
  const tiltRef = useRef<HTMLDivElement>(null);

  const isFlipped = controlledFlipped ?? internalFlipped;
  const dict = getDictionary(language);

  const exactOvr = computePlayerOvr(player.position, player.role, player.attributes);
  const materialRarity = resolveMaterialRarity(exactOvr, player.age, player.leagueTier);
  const visualSurface = resolveCardVisualSurface(materialRarity, player.activeMilestone);
  const surfaceStyle = SURFACE_VISUALS[visualSurface];
  const activeAccent = primaryColor ?? surfaceStyle.accent;
  const resolvedClubCode = clubCode ?? deriveClubCode(clubName);

  const summary = computeCardSummaryMetrics(player.position, player.attributes);
  const fullName = `${player.firstName} ${player.lastName}`;
  const isUnscouted = !player.scouting.isFullyScouted && Boolean(player.scouting.ovrRange);
  const ovrDisplay =
    isUnscouted && player.scouting.ovrRange
      ? `${player.scouting.ovrRange[0]}–${player.scouting.ovrRange[1]}`
      : String(exactOvr);

  const summaryItems =
    summary.kind === 'skater'
      ? summary.keys.map((key) => ({
          key,
          label: dict.skaterSummaryShort[key],
          value: summary.values[key],
        }))
      : summary.keys.map((key) => ({
          key,
          label: dict.goalieSummaryShort[key],
          value: summary.values[key],
        }));

  // 24 Granular FM Attribute Groups for the Flipped Back
  const attributeGroups =
    player.position === 'G'
      ? GOALIE_ATTRIBUTE_GROUPS.map((g) => ({
          groupKey: g.groupKey,
          shortLabel: dict.goalieSummaryShort[g.groupKey],
          groupTitle: dict.goalieGroupNames[g.groupKey],
          rows: g.attributes.map((attrKey) => ({
            key: attrKey,
            label: dict.goalieAttributes[attrKey],
            value: (player.attributes as GoalieAttributes)[attrKey],
          })),
        }))
      : SKATER_ATTRIBUTE_GROUPS.map((g) => ({
          groupKey: g.groupKey,
          shortLabel: dict.skaterSummaryShort[g.groupKey],
          groupTitle: dict.skaterGroupNames[g.groupKey],
          rows: g.attributes.map((attrKey) => ({
            key: attrKey,
            label: dict.skaterAttributes[attrKey],
            value: (player.attributes as SkaterAttributes)[attrKey],
          })),
        }));

  const currentGroup = attributeGroups[activeGroupIdx] ?? attributeGroups[0];

  const exactCapsules = potentialCeilingToCapsules(player.potentialCeiling);
  const minPotCapsules = player.scouting.potentialCapsulesRange?.[0] ?? exactCapsules;
  const maxPotCapsules = player.scouting.potentialCapsulesRange?.[1] ?? exactCapsules;
  const ceilingRangeText = `${player.scouting.potentialCeilingRange[0]}–${player.scouting.potentialCeilingRange[1]}`;

  const trainingOptions =
    player.position === 'G' ? GOALIE_TRAINING_OPTIONS : SKATER_TRAINING_OPTIONS;

  const setFlippedState = (next: boolean) => {
    if (tiltRef.current) {
      tiltRef.current.style.transform = 'rotateX(0deg) rotateY(0deg)';
    }
    if (controlledFlipped === undefined) {
      setInternalFlipped(next);
    }
    onFlipChange?.(next);
  };

  const handleToggleFlip = (e?: React.MouseEvent<HTMLDivElement>) => {
    if (e) {
      const target = e.target as HTMLElement | null;
      if (target?.closest('button, select, option, [data-no-flip="true"]')) {
        return;
      }
    }
    setFlippedState(!isFlipped);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = tiltRef.current;
    if (!el) return;
    if (isFlipped) {
      el.style.transform = 'rotateX(0deg) rotateY(0deg)';
      return;
    }
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - py) * 7;
    const ry = (px - 0.5) * 7;
    el.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    el.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
    el.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
  };

  const handleMouseLeave = () => {
    const el = tiltRef.current;
    if (!el) return;
    el.style.transform = 'rotateX(0deg) rotateY(0deg)';
  };

  const stats = player.currentSeasonStats;
  const statFooter =
    player.position === 'G' && stats.savePct !== undefined
      ? `${stats.gamesPlayed} GP · ${stats.savePct.toFixed(1)}% SV · ${(stats.gaa ?? 0).toFixed(2)} GAA`
      : `${stats.gamesPlayed} GP · ${stats.goals} G · ${stats.assists} A · ${
          stats.plusMinus >= 0 ? `+${stats.plusMinus}` : stats.plusMinus
        }`;

  return (
    <div className={`perspective-1200 w-full mx-auto ${className}`}>
      <div
        ref={tiltRef}
        data-testid="player-card-root"
        data-flipped={isFlipped ? 'true' : 'false'}
        role="button"
        tabIndex={0}
        onClick={handleToggleFlip}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleToggleFlip();
          }
        }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className={`card-tilt cursor-pointer w-full h-full select-none focus:outline-none ${
          isFlipped ? 'is-flipped' : ''
        }`}
      >
        <div className="card-inner">
          {/* FRONT COLLECTIBLE SLAB */}
          <div
            data-testid="card-face-front"
            aria-hidden={isFlipped}
            style={{ zIndex: isFlipped ? 1 : 2 }}
            className={`card-face ${surfaceStyle.materialClass} p-4 flex flex-col justify-between ${
              isFlipped ? 'pointer-events-none' : 'pointer-events-auto'
            }`}
          >
            {surfaceStyle.sheenClass ? <div className={surfaceStyle.sheenClass} /> : null}
            <div
              aria-hidden="true"
              className="absolute top-0 right-0 w-36 h-36 pointer-events-none"
              style={{
                background: `linear-gradient(225deg, ${hexToRgba(activeAccent, 0.14)} 0%, ${hexToRgba(secondaryColor, 0.24)} 32%, transparent 62%)`,
              }}
            />
            <div className="card-glare" />

            {/* Top Header */}
            <div className="relative z-10 flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5">
                <span
                  data-testid="card-ovr-display"
                  className={`font-display font-bold leading-[0.9] text-[#0F172A] ${
                    isUnscouted ? 'text-[28px] pt-1' : 'text-[42px]'
                  }`}
                >
                  {ovrDisplay}
                </span>
                <div className="pt-0.5">
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-mono-num font-semibold bg-white/80 border border-slate-200 text-[#0F172A]">
                    {player.position} · {player.role}
                  </span>
                  <div className="flex items-center gap-1 mt-1 text-[10px] font-mono-num text-[#64748B]">
                    <FlagBadge nation={player.nationality} />
                    <span>{player.nationality}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-end gap-1">
                <span
                  className="px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wide"
                  style={{
                    backgroundColor: surfaceStyle.pillBg,
                    color: surfaceStyle.pillText,
                    border: `1px solid ${surfaceStyle.accent}33`,
                  }}
                >
                  {dict.surfaces[visualSurface].label}
                </span>
                <span className="font-mono-num text-[9.5px] text-[#94A3B8]">
                  {player.cardSerial}
                </span>
              </div>
            </div>

            {/* Center Art Chamber: Combined C4 (Radar Hero + 44x44 Corner Logo & Jersey) | Radar | Jersey */}
            <div
              className="relative z-10 flex-1 my-2.5 rounded-xl border border-slate-200/70 chamber-grid overflow-hidden flex items-center justify-center p-1.5"
              style={{
                background:
                  artMode === 'combined'
                    ? 'rgba(255, 255, 255, 0.85)'
                    : `radial-gradient(circle at 50% 48%, ${activeAccent}14 0%, rgba(255,255,255,0.70) 74%)`,
              }}
            >
              {artMode === 'combined' ? (
                <div className="relative w-full h-full flex items-center justify-center">
                  <div className="w-[186px] h-[146px] -mt-3">
                    <CardRadarArt
                      axes={summaryItems}
                      accentColor={activeAccent}
                      jerseyNumber={player.jerseyNumber}
                      showWatermark={false}
                    />
                  </div>
                  <div
                    data-testid="corner-crest-badge"
                    className="absolute left-1.5 bottom-1.5 z-20 w-[44px] h-[44px] p-1 rounded-lg bg-white/92 backdrop-blur-sm border border-slate-200/90 flex items-center justify-center"
                    style={{
                      boxShadow: `0 6px 16px -8px ${hexToRgba(activeAccent, 0.28)}`,
                    }}
                  >
                    <CardCornerCrest
                      code={resolvedClubCode}
                      primary={activeAccent}
                      secondary={secondaryColor}
                      className="w-8 h-8"
                    />
                  </div>
                  <div
                    data-testid="corner-jersey-badge"
                    className="absolute right-1.5 bottom-1.5 z-20 w-[44px] h-[44px] p-1 rounded-lg bg-white/92 backdrop-blur-sm border border-slate-200/90 flex items-center justify-center"
                    style={{
                      boxShadow: `0 6px 16px -8px ${hexToRgba(activeAccent, 0.28)}`,
                    }}
                  >
                    <CardJerseyArt
                      lastName={player.lastName}
                      jerseyNumber={player.jerseyNumber}
                      primaryColor={activeAccent}
                      secondaryColor={secondaryColor}
                      compact
                    />
                  </div>
                </div>
              ) : artMode === 'radar' ? (
                <CardRadarArt
                  axes={summaryItems}
                  accentColor={activeAccent}
                  jerseyNumber={player.jerseyNumber}
                />
              ) : (
                <CardJerseyArt
                  lastName={player.lastName}
                  jerseyNumber={player.jerseyNumber}
                  primaryColor={activeAccent}
                  secondaryColor={secondaryColor}
                />
              )}
            </div>

            {/* Bottom Identity & 6-Column Telemetry Strip */}
            <div className="relative z-10">
              <div className="mb-2.5">
                <div className="font-display font-bold text-[19px] leading-tight text-[#0F172A] truncate">
                  {fullName}
                </div>
                <div className="text-[11px] text-[#64748B] truncate mt-0.5">
                  {clubName} · #{player.jerseyNumber} · {player.age} {dict.ui.yearsShort}
                </div>
              </div>

              <div
                className="grid grid-cols-6 pt-1.5 gap-0.5 px-2 pb-1.5 rounded-xl"
                style={{
                  backgroundColor: hexToRgba(activeAccent, 0.045),
                  borderTop: `2px solid ${activeAccent}`,
                }}
              >
                {summaryItems.map((item, idx) => (
                  <button
                    key={item.key}
                    type="button"
                    data-testid={`front-metric-btn-${item.key}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveGroupIdx(idx);
                      setFlippedState(true);
                    }}
                    className={`text-center py-1 rounded-md hover:bg-slate-900/[0.05] transition-colors cursor-pointer ${
                      idx > 0 ? 'border-l border-slate-200/70 rounded-l-none' : ''
                    }`}
                  >
                    <div className="text-[8.5px] font-mono-num uppercase text-[#64748B]">
                      {item.label}
                    </div>
                    <div
                      className={`font-mono-num text-[12px] font-semibold mt-0.5 ${
                        item.value >= 85 ? 'text-[#0F172A]' : 'text-[#334155]'
                      }`}
                    >
                      {isUnscouted ? `${Math.max(40, item.value - 4)}+` : item.value}
                    </div>
                    <div
                      className="mx-auto mt-0.5 h-[2px] w-4 rounded-full"
                      style={{
                        backgroundColor:
                          !isUnscouted && item.value >= 85 ? activeAccent : 'transparent',
                      }}
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* BACK ANALYTICAL FM SLAB */}
          <div
            data-testid="card-face-back"
            aria-hidden={!isFlipped}
            style={{ zIndex: isFlipped ? 2 : 1 }}
            className={`card-face card-back p-4 flex flex-col justify-between ${
              isFlipped ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
          >
            <div>
              <div className="flex items-start justify-between pb-2 border-b border-[#E2E8F0]">
                <div className="min-w-0">
                  <div className="font-display font-bold text-base text-[#0F172A] truncate">
                    {fullName}
                  </div>
                  <div className="text-[10.5px] text-[#64748B] font-mono-num mt-0.5">
                    {player.position} · {dict.roles[player.role]} ·{' '}
                    {player.handedness === 'L' ? dict.ui.leftStick : dict.ui.rightStick}
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-lg bg-[#F1F5F9] border border-[#E2E8F0] font-display font-bold text-base text-[#0F172A]">
                  {ovrDisplay}
                </span>
              </div>

              {/* 6 Category Pills to inspect all 24 FM attributes */}
              <div
                data-no-flip="true"
                className="relative z-10 grid grid-cols-6 gap-1 mt-2.5 p-0.5 rounded-lg bg-[#F1F5F9] border border-[#E2E8F0]"
                onClick={(e) => e.stopPropagation()}
              >
                {attributeGroups.map((group, idx) => {
                  const active = idx === activeGroupIdx;
                  return (
                    <button
                      key={group.groupKey}
                      type="button"
                      data-testid={`attr-group-tab-${group.groupKey}`}
                      aria-pressed={active}
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveGroupIdx(idx);
                      }}
                      style={
                        active
                          ? {
                              backgroundColor: '#FFFFFF',
                              color: activeAccent,
                              boxShadow: '0 1px 2px rgba(15, 23, 42, 0.08)',
                            }
                          : undefined
                      }
                      className={`py-1.5 rounded-md text-[10px] font-mono-num font-semibold cursor-pointer transition-colors ${
                        active ? '' : 'text-[#64748B] hover:text-[#0F172A]'
                      }`}
                    >
                      {group.shortLabel}
                    </button>
                  );
                })}
              </div>

              <div className="mt-2 text-[10.5px] font-semibold text-[#334155]">
                {currentGroup.groupTitle}
              </div>

              {/* 4 Granular Attributes of Selected Category */}
              <div className="mt-1.5 space-y-2">
                {currentGroup.rows.map((row) => (
                  <div key={row.key}>
                    <div className="flex items-center justify-between text-[11px] mb-0.5">
                      <span className="text-[#475569] truncate">{row.label}</span>
                      <span className="font-mono-num font-semibold text-[#0F172A]">
                        {isUnscouted
                          ? `${Math.max(40, row.value - 5)}–${Math.min(99, row.value + 4)}`
                          : row.value}
                      </span>
                    </div>
                    <div className="w-full h-[3px] rounded-full bg-[#E2E8F0] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${row.value}%`,
                          backgroundColor: activeAccent,
                          opacity: isUnscouted ? 0.55 : 1,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Potential, Contract, Active Training Focus & Season Line */}
            <div className="pt-2.5 border-t border-[#E2E8F0] space-y-1.5 text-[11px]">
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">{dict.ui.potentialLabel}</span>
                <span className="inline-flex items-center gap-2">
                  <PotentialCapsules
                    minLevel={minPotCapsules}
                    maxLevel={maxPotCapsules}
                    accentColor={activeAccent}
                  />
                  <span className="font-mono-num font-semibold text-[#0F172A]">
                    {ceilingRangeText}
                  </span>
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">{dict.ui.contractLabel}</span>
                <span className="font-mono-num text-[#334155]">
                  {dict.contracts[player.contract.type]} · {player.contract.yearsRemaining}y
                </span>
              </div>

              {onTrainingFocusChange ? (
                <div
                  className="pt-0.5"
                  onClick={(e) => e.stopPropagation()}
                  onKeyDown={(e) => e.stopPropagation()}
                >
                  <select
                    data-testid="training-focus-select"
                    aria-label={dict.ui.trainingFocusLabel}
                    value={player.trainingFocus}
                    onChange={(e) => {
                      e.stopPropagation();
                      onTrainingFocusChange(player.id, e.target.value as TrainingFocus);
                    }}
                    className="w-full bg-[#F8FAFC] border border-[#E2E8F0] text-[#0F172A] px-2 py-1 rounded-md text-[11px] font-medium cursor-pointer focus:outline-none focus:ring-1 focus:ring-slate-300"
                  >
                    {trainingOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {dict.trainingFocuses[opt]}
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}

              <div className="pt-0.5 flex items-center justify-between text-[10px] font-mono-num text-[#64748B]">
                <span>{statFooter}</span>
                <button
                  type="button"
                  data-testid="card-back-flip-btn"
                  aria-label={dict.ui.flipToFront}
                  onClick={(e) => {
                    e.stopPropagation();
                    setFlippedState(false);
                  }}
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-slate-200/70 text-[#475569] hover:text-[#0F172A] cursor-pointer transition-colors"
                >
                  <RefreshCw className="w-3 h-3" strokeWidth={1.7} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
