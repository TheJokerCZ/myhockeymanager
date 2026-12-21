import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import {
  SKATER_ATTRIBUTE_GROUPS,
  computeCardSummaryMetrics,
  computePlayerOvr,
  potentialCeilingToCapsules,
} from '../../engine';
import type { SkaterAttributes, SkaterPlayer } from '../../engine';
import { getDictionary } from '../../i18n';
import type { CardArtMode, SupportedLanguage } from '../../i18n';
import type { ClubThemePreview } from '../../data/clubsPreview';
import { CardJerseyArt } from './CardJerseyArt';
import { CardRadarArt } from './CardRadarArt';
import { FlagBadge } from './FlagBadge';
import { PotentialCapsules } from './PotentialCapsules';

type AttributeCardVariant = 'ribbon' | 'spine' | 'prism' | 'header' | 'aura';

interface VariantMeta {
  id: AttributeCardVariant;
  badge: string;
  titleCs: string;
  titleEn: string;
  noteCs: string;
  noteEn: string;
}

const ATTRIBUTE_CARD_VARIANTS: readonly VariantMeta[] = [
  {
    id: 'ribbon',
    badge: 'A',
    titleCs: 'Horizon Ribbon',
    titleEn: 'Horizon Ribbon',
    noteCs:
      'Inspirováno tvým oblíbeným Návrhem 05: tenké dvoubarevné proužky klubu nahoře i dole, čistý znak a ultra-jemný horní nádech.',
    noteEn:
      'Inspired by your favorite Option 05: crisp dual-color club ribbons top and bottom, mini crest, and whisper-light top tint.',
  },
  {
    id: 'spine',
    badge: 'B',
    titleCs: 'Left Identity Spine',
    titleEn: 'Left Identity Spine',
    noteCs:
      'Architektonický 7px svislý hřbet v klubových barvách po levé hraně a monogram klubu nahoře. Zbytek karty zůstává sněhově čistý.',
    noteEn:
      'Architectural 7px vertical club spine along the left edge with a crisp monogram badge. Rest of the slab stays pure ceramic.',
  },
  {
    id: 'prism',
    badge: 'C',
    titleCs: 'Corner Glass Prism',
    titleEn: 'Corner Glass Prism',
    noteCs:
      'Decentní diagonální lom skla v pravém horním rohu v barvách klubu a jemně tónovaný spodní telemetrický proužek s 2px linkou.',
    noteEn:
      'Subtle diagonal glass prism tint in the top-right corner paired with a 2px club divider and lightly tinted telemetry footer.',
  },
  {
    id: 'header',
    badge: 'D',
    titleCs: 'Tinted Club Header',
    titleEn: 'Tinted Club Header',
    noteCs:
      'Horní pás karty (OVR, pozice, znak, edice) leží na lehkém klubovém tónování — okamžitá čitelnost týmu při skládání formací.',
    noteEn:
      'Refined light club-tinted header band housing OVR, role, and crest for instant team recognition across lineups.',
  },
  {
    id: 'aura',
    badge: 'E',
    titleCs: 'Dual-Tone Aura & OVR Badge',
    titleEn: 'Dual-Tone Aura & OVR Badge',
    noteCs:
      'Výrazný klubový OVR odznak s bílým číslem, dvoubarevné podtržení jména a jemná klubová aura kolem radaru nebo dresu.',
    noteEn:
      'Solid club-color OVR badge with crisp white numerals, dual-tone underline under player name, and soft club aura behind art.',
  },
];

function getClubStripeColor(club: ClubThemePreview): string {
  if (club.id === 'cze') return '#DC2626';
  if (club.id === 'royals') return '#0EA5E9';
  if (club.id === 'bears') return '#B45309';
  if (club.id === 'grizzlies') return '#0F172A';
  return '#0F172A';
}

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
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function ClubMiniCrest({
  code,
  primary,
  secondary,
  className = 'w-6 h-6',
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

interface ProposalCardItemProps {
  variant: AttributeCardVariant;
  player: SkaterPlayer;
  club: ClubThemePreview;
  language: SupportedLanguage;
  artMode: CardArtMode;
}

function ProposalCardItem({
  variant,
  player,
  club,
  language,
  artMode,
}: ProposalCardItemProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [activeGroupIdx, setActiveGroupIdx] = useState(0);

  const dict = getDictionary(language);
  const primary = club.primaryColor;
  const stripe = getClubStripeColor(club);
  const softPrimary = hexToRgba(primary, 0.09);
  const whisperPrimary = hexToRgba(primary, 0.045);
  const prismPrimary = hexToRgba(primary, 0.14);
  const prismStripe = hexToRgba(stripe, 0.24);
  const softBorder = hexToRgba(primary, 0.22);

  const ovr = computePlayerOvr(player.position, player.role, player.attributes);
  const summary = computeCardSummaryMetrics(player.position, player.attributes);
  const summaryItems =
    summary.kind === 'skater'
      ? summary.keys.map((key) => ({
          key,
          label: dict.skaterSummaryShort[key],
          value: summary.values[key],
        }))
      : [];

  const attributeGroups = SKATER_ATTRIBUTE_GROUPS.map((g) => ({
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
  const potCapsules = potentialCeilingToCapsules(player.potentialCeiling);
  const fullName = `${player.firstName} ${player.lastName}`;

  const handleRootClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, select, option, [data-no-flip="true"]')) {
      return;
    }
    setIsFlipped((prev) => !prev);
  };

  const renderCenterArt = () =>
    artMode !== 'jersey' ? (
      <CardRadarArt
        axes={summaryItems}
        accentColor={primary}
        jerseyNumber={player.jerseyNumber}
      />
    ) : (
      <CardJerseyArt
        lastName={player.lastName}
        jerseyNumber={player.jerseyNumber}
        primaryColor={primary}
        secondaryColor={stripe}
      />
    );

  const renderFrontMetricStrip = (tintedFooter = false) => (
    <div
      className={`grid grid-cols-6 pt-1.5 gap-0.5 ${
        tintedFooter ? 'px-2 pb-1.5 rounded-xl' : 'border-t border-slate-200/90'
      }`}
      style={
        tintedFooter
          ? {
              backgroundColor: whisperPrimary,
              borderTop: `2px solid ${primary}`,
            }
          : undefined
      }
    >
      {summaryItems.map((item, idx) => (
        <button
          key={item.key}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setActiveGroupIdx(idx);
            setIsFlipped(true);
          }}
          className={`text-center py-1 rounded-md hover:bg-slate-900/[0.05] transition-colors cursor-pointer ${
            idx > 0 ? 'border-l border-slate-200/70 rounded-l-none' : ''
          }`}
        >
          <div className="text-[8.5px] font-mono-num uppercase text-[#64748B]">{item.label}</div>
          <div
            className={`font-mono-num text-[12px] font-semibold mt-0.5 ${
              item.value >= 85 ? 'text-[#0F172A]' : 'text-[#334155]'
            }`}
          >
            {item.value}
          </div>
          <div
            className="mx-auto mt-0.5 h-[2px] w-4 rounded-full"
            style={{ backgroundColor: item.value >= 85 ? primary : 'transparent' }}
          />
        </button>
      ))}
    </div>
  );

  const renderBackFace = () => (
    <div
      aria-hidden={!isFlipped}
      style={{ zIndex: isFlipped ? 2 : 1 }}
      className={`card-face card-back flex flex-col justify-between overflow-hidden ${
        isFlipped ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      {/* Top club bar on back face for cohesive identity */}
      <div className="h-1.5 w-full flex shrink-0">
        <div className="flex-[3]" style={{ backgroundColor: primary }} />
        <div className="flex-1" style={{ backgroundColor: stripe }} />
      </div>

      <div className="flex-1 p-4 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between pb-2 border-b border-[#E2E8F0]">
            <div className="flex items-center gap-2 min-w-0">
              <ClubMiniCrest code={club.code} primary={primary} secondary={stripe} />
              <div className="min-w-0">
                <div className="font-display font-bold text-base text-[#0F172A] truncate leading-tight">
                  {fullName}
                </div>
                <div className="text-[10px] text-[#64748B] font-mono-num">
                  {player.position} · {dict.roles[player.role]} · #{player.jerseyNumber}
                </div>
              </div>
            </div>
            <span
              className="px-2 py-0.5 rounded-lg font-display font-bold text-base text-white leading-tight"
              style={{ backgroundColor: primary }}
            >
              {ovr}
            </span>
          </div>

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
                  aria-pressed={active}
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveGroupIdx(idx);
                  }}
                  style={
                    active
                      ? {
                          backgroundColor: '#FFFFFF',
                          color: primary,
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

          <div className="mt-2.5 text-[10.5px] font-semibold text-[#334155]">
            {currentGroup.groupTitle}
          </div>

          <div className="mt-1.5 space-y-2">
            {currentGroup.rows.map((row) => (
              <div key={row.key}>
                <div className="flex items-center justify-between text-[11px] mb-0.5">
                  <span className="text-[#475569] truncate">{row.label}</span>
                  <span className="font-mono-num font-semibold text-[#0F172A]">{row.value}</span>
                </div>
                <div className="w-full h-[3px] rounded-full bg-[#E2E8F0] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${row.value}%`, backgroundColor: primary }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-2.5 border-t border-[#E2E8F0] space-y-1.5 text-[11px]">
          <div className="flex items-center justify-between">
            <span className="text-[#64748B]">{dict.ui.potentialLabel}</span>
            <span className="inline-flex items-center gap-2">
              <PotentialCapsules minLevel={potCapsules} accentColor={primary} />
              <span className="font-mono-num font-semibold text-[#0F172A]">
                {player.scouting.potentialCeilingRange[0]}–{player.scouting.potentialCeilingRange[1]}
              </span>
            </span>
          </div>
          <div className="flex items-center justify-between text-[10px] font-mono-num text-[#64748B]">
            <span>
              {player.currentSeasonStats.gamesPlayed} GP · {player.currentSeasonStats.goals} G ·{' '}
              {player.currentSeasonStats.assists} A
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsFlipped(false);
              }}
              aria-label={dict.ui.flipToFront}
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-slate-200/70 text-[#475569] cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" strokeWidth={1.7} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const renderFrontFace = () => {
    const faceBase = `card-face flex flex-col justify-between bg-white ${
      isFlipped ? 'pointer-events-none' : 'pointer-events-auto'
    }`;

    // A — Horizon Ribbon (inspired by Option 05)
    if (variant === 'ribbon') {
      return (
        <div
          aria-hidden={isFlipped}
          className={faceBase}
          style={{
            zIndex: isFlipped ? 1 : 2,
            border: `1px solid ${softBorder}`,
            background: `linear-gradient(180deg, ${hexToRgba(primary, 0.05)} 0%, #FFFFFF 28%, #FFFFFF 100%)`,
          }}
        >
          <div className="h-[5px] w-full flex shrink-0">
            <div className="flex-[2]" style={{ backgroundColor: primary }} />
            <div className="flex-1" style={{ backgroundColor: stripe }} />
          </div>

          <div className="flex-1 p-4 flex flex-col justify-between">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5">
                <span className="font-display font-bold text-[42px] leading-[0.88] text-[#0F172A]">
                  {ovr}
                </span>
                <div className="pt-0.5">
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-mono-num font-semibold bg-white border border-slate-200 text-[#0F172A]">
                    {player.position} · {player.role}
                  </span>
                  <div className="flex items-center gap-1 mt-1 text-[10px] font-mono-num text-[#64748B]">
                    <FlagBadge nation={player.nationality} />
                    <span>{player.nationality}</span>
                  </div>
                </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                <ClubMiniCrest code={club.code} primary={primary} secondary={stripe} />
                <span className="font-mono-num text-[9.5px] text-[#94A3B8]">
                  {player.cardSerial}
                </span>
              </div>
            </div>

            <div
              className="flex-1 my-2.5 rounded-xl border border-slate-200/70 chamber-grid flex items-center justify-center p-2"
              style={{
                background: `radial-gradient(circle at 50% 48%, ${hexToRgba(primary, 0.1)} 0%, rgba(255,255,255,0.78) 74%)`,
              }}
            >
              {renderCenterArt()}
            </div>

            <div>
              <div className="mb-2">
                <div className="font-display font-bold text-[19px] leading-tight text-[#0F172A] truncate">
                  {fullName}
                </div>
                <div className="text-[11px] text-[#64748B] truncate mt-0.5">
                  {club.name} · #{player.jerseyNumber} · {player.age} {dict.ui.yearsShort}
                </div>
              </div>
              {renderFrontMetricStrip()}
            </div>
          </div>

          <div className="h-[3px] w-full flex shrink-0">
            <div className="flex-1" style={{ backgroundColor: stripe }} />
            <div className="flex-[2]" style={{ backgroundColor: primary }} />
          </div>
        </div>
      );
    }

    // B — Left Identity Spine
    if (variant === 'spine') {
      return (
        <div
          aria-hidden={isFlipped}
          className={`${faceBase} flex-row`}
          style={{
            zIndex: isFlipped ? 1 : 2,
            border: `1px solid ${hexToRgba(primary, 0.18)}`,
          }}
        >
          {/* 7px architectural club spine */}
          <div className="w-[7px] h-full flex flex-col shrink-0">
            <div className="flex-[7]" style={{ backgroundColor: primary }} />
            <div className="flex-[3]" style={{ backgroundColor: stripe }} />
          </div>

          <div className="flex-1 p-4 flex flex-col justify-between min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5">
                <span className="font-display font-bold text-[42px] leading-[0.88] text-[#0F172A]">
                  {ovr}
                </span>
                <div className="pt-0.5">
                  <span
                    className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-mono-num font-semibold"
                    style={{ backgroundColor: softPrimary, color: primary }}
                  >
                    {player.position} · {player.role}
                  </span>
                  <div className="flex items-center gap-1 mt-1 text-[10px] font-mono-num text-[#64748B]">
                    <FlagBadge nation={player.nationality} />
                    <span>{player.nationality}</span>
                  </div>
                </div>
              </div>
              <div
                className="px-2 py-0.5 rounded-md text-[10px] font-display font-bold tracking-wide text-white"
                style={{ backgroundColor: primary }}
              >
                {club.code}
              </div>
            </div>

            <div className="flex-1 my-2.5 rounded-xl border border-slate-200/70 chamber-grid bg-[#F8FAFC]/70 flex items-center justify-center p-2">
              {renderCenterArt()}
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-display font-bold text-[19px] leading-tight text-[#0F172A] truncate">
                    {fullName}
                  </div>
                  <div className="text-[11px] text-[#64748B] truncate mt-0.5">
                    {club.name} · #{player.jerseyNumber}
                  </div>
                </div>
                <span className="font-mono-num text-[10px] text-[#94A3B8] shrink-0">
                  {player.cardSerial}
                </span>
              </div>
              {renderFrontMetricStrip()}
            </div>
          </div>
        </div>
      );
    }

    // C — Corner Glass Prism
    if (variant === 'prism') {
      return (
        <div
          aria-hidden={isFlipped}
          className={`${faceBase} p-4`}
          style={{
            zIndex: isFlipped ? 1 : 2,
            border: `1px solid ${softBorder}`,
          }}
        >
          {/* Subtle top-right diagonal glass prism */}
          <div
            aria-hidden="true"
            className="absolute top-0 right-0 w-36 h-36 pointer-events-none"
            style={{
              background: `linear-gradient(225deg, ${prismPrimary} 0%, ${prismStripe} 32%, transparent 62%)`,
            }}
          />

          <div className="relative z-10 flex items-start justify-between gap-2">
            <div className="flex items-start gap-2.5">
              <span className="font-display font-bold text-[42px] leading-[0.88] text-[#0F172A]">
                {ovr}
              </span>
              <div className="pt-0.5">
                <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-mono-num font-semibold bg-white border border-slate-200 text-[#0F172A]">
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
                className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white/90"
                style={{ color: primary, border: `1px solid ${softBorder}` }}
              >
                {club.code} · {player.cardSerial}
              </span>
            </div>
          </div>

          <div className="relative z-10 flex-1 my-2.5 rounded-xl border border-slate-200/70 chamber-grid bg-[#FFFFFF]/80 flex items-center justify-center p-2">
            {renderCenterArt()}
          </div>

          <div className="relative z-10">
            <div className="mb-2 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="font-display font-bold text-[19px] leading-tight text-[#0F172A] truncate">
                  {fullName}
                </div>
                <div className="text-[11px] text-[#64748B] truncate mt-0.5">
                  {club.name} · #{player.jerseyNumber} · {player.age} {dict.ui.yearsShort}
                </div>
              </div>
              <ClubMiniCrest code={club.code} primary={primary} secondary={stripe} />
            </div>
            {renderFrontMetricStrip(true)}
          </div>
        </div>
      );
    }

    // D — Tinted Club Header
    if (variant === 'header') {
      return (
        <div
          aria-hidden={isFlipped}
          className={faceBase}
          style={{
            zIndex: isFlipped ? 1 : 2,
            border: `1px solid ${softBorder}`,
          }}
        >
          {/* Light club-tinted header band */}
          <div
            className="px-4 py-3 flex items-center justify-between gap-2 shrink-0"
            style={{
              backgroundColor: softPrimary,
              borderBottom: `1px solid ${softBorder}`,
            }}
          >
            <div className="flex items-center gap-2.5">
              <ClubMiniCrest code={club.code} primary={primary} secondary={stripe} />
              <div>
                <div className="font-display font-bold text-xs text-[#0F172A] leading-tight">
                  {club.name}
                </div>
                <div className="flex items-center gap-1 mt-0.5 text-[10px] font-mono-num text-[#475569]">
                  <FlagBadge nation={player.nationality} />
                  <span>
                    {player.position} · {player.role} · #{player.jerseyNumber}
                  </span>
                </div>
              </div>
            </div>
            <div className="text-right leading-none">
              <div
                className="font-display font-bold text-[34px]"
                style={{ color: primary }}
              >
                {ovr}
              </div>
            </div>
          </div>

          <div className="flex-1 p-4 pt-3 flex flex-col justify-between">
            <div className="flex-1 mb-2.5 rounded-xl border border-slate-200/70 chamber-grid bg-[#F8FAFC]/70 flex items-center justify-center p-2">
              {renderCenterArt()}
            </div>

            <div>
              <div className="mb-2 flex items-baseline justify-between gap-2">
                <div className="font-display font-bold text-[19px] leading-tight text-[#0F172A] truncate">
                  {fullName}
                </div>
                <span className="font-mono-num text-[10px] text-[#94A3B8] shrink-0">
                  {player.cardSerial}
                </span>
              </div>
              {renderFrontMetricStrip()}
            </div>
          </div>
        </div>
      );
    }

    // E — Dual-Tone Aura & Solid Club OVR Badge
    return (
      <div
        aria-hidden={isFlipped}
        className={`${faceBase} p-4`}
        style={{
          zIndex: isFlipped ? 1 : 2,
          border: `1px solid ${softBorder}`,
        }}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div
              className="w-12 h-12 rounded-xl flex flex-col items-center justify-center text-white shadow-sm leading-none shrink-0"
              style={{
                background: `linear-gradient(145deg, ${primary} 0%, ${stripe} 140%)`,
              }}
            >
              <span className="font-display font-bold text-[24px]">{ovr}</span>
              <span className="font-mono-num text-[7.5px] opacity-85">OVR</span>
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 text-[10px] font-mono-num font-semibold text-[#0F172A]">
                <FlagBadge nation={player.nationality} />
                <span>
                  {player.position} · {player.role}
                </span>
              </div>
              <div className="text-[10px] font-mono-num text-[#64748B] mt-0.5">
                {player.cardSerial}
              </div>
            </div>
          </div>
          <ClubMiniCrest code={club.code} primary={primary} secondary={stripe} />
        </div>

        <div
          className="flex-1 my-2.5 rounded-xl border border-slate-200/70 chamber-grid flex items-center justify-center p-2"
          style={{
            background: `radial-gradient(circle at 30% 35%, ${hexToRgba(primary, 0.14)} 0%, transparent 55%), radial-gradient(circle at 75% 68%, ${hexToRgba(stripe, 0.14)} 0%, transparent 55%), rgba(255,255,255,0.85)`,
          }}
        >
          {renderCenterArt()}
        </div>

        <div>
          <div className="mb-2">
            <div className="font-display font-bold text-[19px] leading-tight text-[#0F172A] truncate">
              {fullName}
            </div>
            <div className="mt-1 mb-1 h-[2.5px] w-16 rounded-full flex overflow-hidden">
              <div className="flex-[2]" style={{ backgroundColor: primary }} />
              <div className="flex-1" style={{ backgroundColor: stripe }} />
            </div>
            <div className="text-[11px] text-[#64748B] truncate">
              {club.name} · #{player.jerseyNumber} · {player.age} {dict.ui.yearsShort}
            </div>
          </div>
          {renderFrontMetricStrip()}
        </div>
      </div>
    );
  };

  return (
    <div className="perspective-1200 h-[412px] max-w-[296px] w-full mx-auto">
      <div
        role="button"
        tabIndex={0}
        data-flipped={isFlipped ? 'true' : 'false'}
        onClick={handleRootClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setIsFlipped((prev) => !prev);
          }
        }}
        className={`card-tilt cursor-pointer w-full h-full select-none focus:outline-none ${
          isFlipped ? 'is-flipped' : ''
        }`}
      >
        <div className="card-inner">
          {renderFrontFace()}
          {renderBackFace()}
        </div>
      </div>
    </div>
  );
}

type CombinedLayout =
  | 'radar-bottom-corners'
  | 'radar-diagonal-corners'
  | 'radar-top-corners'
  | 'split'
  | 'module'
  | 'layered';

interface CombinedMeta {
  layout: CombinedLayout;
  badge: string;
  titleCs: string;
  titleEn: string;
  noteCs: string;
  noteEn: string;
}

const COMBINED_C_CORNER_LAYOUTS: readonly CombinedMeta[] = [
  {
    layout: 'radar-bottom-corners',
    badge: 'C4',
    titleCs: 'Radar + Logo a mini dres dole',
    titleEn: 'Radar + Bottom Corner Logo & Jersey',
    noteCs:
      'Velký 6-osý radar tvoří čistý střed karty. V levém dolním rohu sedí znak klubu a v pravém dolním rohu ostrý mini dres.',
    noteEn:
      'Dominant central radar with the club crest anchored bottom-left and a crisp compact mini jersey bottom-right.',
  },
  {
    layout: 'radar-diagonal-corners',
    badge: 'C5',
    titleCs: 'Radar + Diagonální rohy',
    titleEn: 'Radar + Diagonal Logo & Jersey',
    noteCs:
      'Znak klubu vlevo nahoře a mini dres vpravo dole tvoří dynamickou diagonálu rovnoběžnou s rohovým lomem stylu C.',
    noteEn:
      'Club crest top-left and compact mini jersey bottom-right creating a sleek diagonal axis matching Style C.',
  },
  {
    layout: 'radar-top-corners',
    badge: 'C6',
    titleCs: 'Radar + Logo a mini dres nahoře',
    titleEn: 'Radar + Top Corner Logo & Jersey',
    noteCs:
      'Horní rohy komory nesou znak klubu a mini dres, zatímco spodní část nabízí maximálně vzdušný prostor pro čtení radaru.',
    noteEn:
      'Top corners hold the club crest and compact mini jersey while the full-scale radar breathes cleanly below.',
  },
];

const COMBINED_C_LAYOUTS: readonly CombinedMeta[] = [
  {
    layout: 'split',
    badge: 'C1',
    titleCs: 'Split Telemetry (50 / 50)',
    titleEn: 'Split Telemetry (50 / 50)',
    noteCs:
      'Středová komora rozdělená jemnou 1px linkou: vlevo minimalistický dres se jmenovkou, vpravo kompletní 6-osý radar. Nulové překrývání.',
    noteEn:
      'Center chamber cleanly split by a 1px hairline: minimalist jersey left, full 6-axis biometric radar right. Zero overlap.',
  },
  {
    layout: 'module',
    badge: 'C2',
    titleCs: 'Hero Dres + Radar modul',
    titleEn: 'Hero Jersey + Radar Widget',
    noteCs:
      'Dominantní dres vlevo jako hlavní vizuál a kompaktní skleněný radarový modul v pravém dolním rohu pro rychlé čtení profilu hráče.',
    noteEn:
      'Hero jersey anchored left paired with a compact frosted-glass radar widget on the bottom-right for instant shape reading.',
  },
  {
    layout: 'layered',
    badge: 'C3',
    titleCs: 'Prostorová vrstva (Dres v radaru)',
    titleEn: 'Layered Depth (Jersey in Radar)',
    noteCs:
      'Velký radar tvoří technické pozadí s popisky po obvodu, zatímco uprostřed levituje dres s jemným bílým halo. Futuristický efekt.',
    noteEn:
      'Full-width radar telemetry perimeter behind a floating center jersey with a crisp white studio halo.',
  },
];

function CombinedPrismCard({
  layout,
  player,
  club,
  language,
}: {
  layout: CombinedLayout;
  player: SkaterPlayer;
  club: ClubThemePreview;
  language: SupportedLanguage;
}) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [activeGroupIdx, setActiveGroupIdx] = useState(0);

  const dict = getDictionary(language);
  const primary = club.primaryColor;
  const stripe = getClubStripeColor(club);
  const whisperPrimary = hexToRgba(primary, 0.045);
  const prismPrimary = hexToRgba(primary, 0.14);
  const prismStripe = hexToRgba(stripe, 0.24);
  const softBorder = hexToRgba(primary, 0.22);

  const ovr = computePlayerOvr(player.position, player.role, player.attributes);
  const summary = computeCardSummaryMetrics(player.position, player.attributes);
  const summaryItems =
    summary.kind === 'skater'
      ? summary.keys.map((key) => ({
          key,
          label: dict.skaterSummaryShort[key],
          value: summary.values[key],
        }))
      : [];

  const attributeGroups = SKATER_ATTRIBUTE_GROUPS.map((g) => ({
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
  const potCapsules = potentialCeilingToCapsules(player.potentialCeiling);
  const fullName = `${player.firstName} ${player.lastName}`;

  const handleRootClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, select, option, [data-no-flip="true"]')) {
      return;
    }
    setIsFlipped((prev) => !prev);
  };

  const isCornerLayout =
    layout === 'radar-bottom-corners' ||
    layout === 'radar-diagonal-corners' ||
    layout === 'radar-top-corners';

  const renderCornerCrestBadge = (posClass: string) => (
    <div
      className={`absolute ${posClass} z-20 w-[44px] h-[44px] p-1 rounded-lg bg-white/92 backdrop-blur-sm border border-slate-200/90 flex items-center justify-center`}
      style={{
        boxShadow: `0 6px 16px -8px ${hexToRgba(primary, 0.28)}`,
      }}
    >
      <ClubMiniCrest code={club.code} primary={primary} secondary={stripe} className="w-8 h-8" />
    </div>
  );

  const renderCornerJerseyBadge = (posClass: string) => (
    <div
      className={`absolute ${posClass} z-20 w-[44px] h-[44px] p-1 rounded-lg bg-white/92 backdrop-blur-sm border border-slate-200/90 flex items-center justify-center`}
      style={{
        boxShadow: `0 6px 16px -8px ${hexToRgba(primary, 0.28)}`,
      }}
    >
      <CardJerseyArt
        lastName={player.lastName}
        jerseyNumber={player.jerseyNumber}
        primaryColor={primary}
        secondaryColor={stripe}
        compact
      />
    </div>
  );

  const renderCombinedChamber = () => {
    if (layout === 'radar-bottom-corners') {
      return (
        <div className="relative w-full h-full flex items-center justify-center">
          <div className="w-[186px] h-[146px] -mt-3">
            <CardRadarArt
              axes={summaryItems}
              accentColor={primary}
              jerseyNumber={player.jerseyNumber}
              showWatermark={false}
            />
          </div>
          {renderCornerCrestBadge('left-1.5 bottom-1.5')}
          {renderCornerJerseyBadge('right-1.5 bottom-1.5')}
        </div>
      );
    }

    if (layout === 'radar-diagonal-corners') {
      return (
        <div className="relative w-full h-full flex items-center justify-center">
          <div className="w-[186px] h-[146px]">
            <CardRadarArt
              axes={summaryItems}
              accentColor={primary}
              jerseyNumber={player.jerseyNumber}
              showWatermark={false}
            />
          </div>
          {renderCornerCrestBadge('left-1.5 top-1.5')}
          {renderCornerJerseyBadge('right-1.5 bottom-1.5')}
        </div>
      );
    }

    if (layout === 'radar-top-corners') {
      return (
        <div className="relative w-full h-full flex items-center justify-center">
          {renderCornerCrestBadge('left-1.5 top-1.5')}
          {renderCornerJerseyBadge('right-1.5 top-1.5')}
          <div className="w-[186px] h-[144px] mt-3">
            <CardRadarArt
              axes={summaryItems}
              accentColor={primary}
              jerseyNumber={player.jerseyNumber}
              showWatermark={false}
            />
          </div>
        </div>
      );
    }

    if (layout === 'split') {
      return (
        <div className="w-full h-full grid grid-cols-2 items-center">
          <div className="h-full flex items-center justify-center pr-1.5 border-r border-slate-200/80">
            <div className="w-full h-[126px]">
              <CardJerseyArt
                lastName={player.lastName}
                jerseyNumber={player.jerseyNumber}
                primaryColor={primary}
                secondaryColor={stripe}
              />
            </div>
          </div>
          <div className="h-full flex items-center justify-center pl-1">
            <div className="w-full h-[132px]">
              <CardRadarArt
                axes={summaryItems}
                accentColor={primary}
                jerseyNumber={player.jerseyNumber}
                showWatermark={false}
              />
            </div>
          </div>
        </div>
      );
    }

    if (layout === 'module') {
      return (
        <div className="relative w-full h-full flex items-center">
          <div className="w-[62%] h-[142px] -ml-1">
            <CardJerseyArt
              lastName={player.lastName}
              jerseyNumber={player.jerseyNumber}
              primaryColor={primary}
              secondaryColor={stripe}
            />
          </div>
          <div
            className="absolute right-1.5 bottom-1.5 w-[108px] h-[98px] rounded-xl bg-white/88 backdrop-blur-md border border-slate-200/90 shadow-sm flex items-center justify-center p-1"
            style={{
              boxShadow: `0 8px 20px -8px ${hexToRgba(primary, 0.25)}, inset 0 1px 0 rgba(255,255,255,0.95)`,
            }}
          >
            <CardRadarArt
              axes={summaryItems}
              accentColor={primary}
              jerseyNumber={player.jerseyNumber}
              showWatermark={false}
            />
          </div>
        </div>
      );
    }

    // layered — jersey floats cleanly inside full-width biometric radar perimeter
    return (
      <div className="relative w-full h-full flex items-center justify-center">
        <div className="absolute inset-0 flex items-center justify-center opacity-95">
          <div className="w-[228px] h-[162px]">
            <CardRadarArt
              axes={summaryItems}
              accentColor={primary}
              jerseyNumber={player.jerseyNumber}
              showWatermark={false}
            />
          </div>
        </div>
        <div
          aria-hidden="true"
          className="absolute w-[108px] h-[108px] rounded-full pointer-events-none"
          style={{
            background:
              'radial-gradient(circle, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.72) 52%, rgba(255,255,255,0) 78%)',
          }}
        />
        <div className="relative z-10 w-[112px] h-[92px] drop-shadow-sm">
          <CardJerseyArt
            lastName={player.lastName}
            jerseyNumber={player.jerseyNumber}
            primaryColor={primary}
            secondaryColor={stripe}
          />
        </div>
      </div>
    );
  };

  return (
    <div className="perspective-1200 h-[412px] max-w-[296px] w-full mx-auto">
      <div
        role="button"
        tabIndex={0}
        data-flipped={isFlipped ? 'true' : 'false'}
        onClick={handleRootClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setIsFlipped((prev) => !prev);
          }
        }}
        className={`card-tilt cursor-pointer w-full h-full select-none focus:outline-none ${
          isFlipped ? 'is-flipped' : ''
        }`}
      >
        <div className="card-inner">
          {/* FRONT — Style C Corner Glass Prism with BOTH Jersey + Radar */}
          <div
            aria-hidden={isFlipped}
            className={`card-face flex flex-col justify-between bg-white p-4 ${
              isFlipped ? 'pointer-events-none' : 'pointer-events-auto'
            }`}
            style={{
              zIndex: isFlipped ? 1 : 2,
              border: `1px solid ${softBorder}`,
            }}
          >
            <div
              aria-hidden="true"
              className="absolute top-0 right-0 w-36 h-36 pointer-events-none"
              style={{
                background: `linear-gradient(225deg, ${prismPrimary} 0%, ${prismStripe} 32%, transparent 62%)`,
              }}
            />

            <div className="relative z-10 flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5">
                <span className="font-display font-bold text-[42px] leading-[0.88] text-[#0F172A]">
                  {ovr}
                </span>
                <div className="pt-0.5">
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-mono-num font-semibold bg-white border border-slate-200 text-[#0F172A]">
                    {player.position} · {player.role}
                  </span>
                  <div className="flex items-center gap-1 mt-1 text-[10px] font-mono-num text-[#64748B]">
                    <FlagBadge nation={player.nationality} />
                    <span>{player.nationality}</span>
                  </div>
                </div>
              </div>
              <span
                className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white/90"
                style={{ color: primary, border: `1px solid ${softBorder}` }}
              >
                {club.code} · {player.cardSerial}
              </span>
            </div>

            <div className="relative z-10 flex-1 my-2.5 rounded-xl border border-slate-200/70 chamber-grid bg-[#FFFFFF]/85 flex items-center justify-center p-1.5 overflow-hidden">
              {renderCombinedChamber()}
            </div>

            <div className="relative z-10">
              <div className="mb-2 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-display font-bold text-[19px] leading-tight text-[#0F172A] truncate">
                    {fullName}
                  </div>
                  <div className="text-[11px] text-[#64748B] truncate mt-0.5">
                    {club.name} · #{player.jerseyNumber} · {player.age} {dict.ui.yearsShort}
                  </div>
                </div>
                {isCornerLayout ? (
                  <span className="font-mono-num text-[10px] text-[#94A3B8] shrink-0">
                    #{player.jerseyNumber}
                  </span>
                ) : (
                  <ClubMiniCrest code={club.code} primary={primary} secondary={stripe} />
                )}
              </div>

              <div
                className="grid grid-cols-6 pt-1.5 gap-0.5 px-2 pb-1.5 rounded-xl"
                style={{
                  backgroundColor: whisperPrimary,
                  borderTop: `2px solid ${primary}`,
                }}
              >
                {summaryItems.map((item, idx) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveGroupIdx(idx);
                      setIsFlipped(true);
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
                      {item.value}
                    </div>
                    <div
                      className="mx-auto mt-0.5 h-[2px] w-4 rounded-full"
                      style={{ backgroundColor: item.value >= 85 ? primary : 'transparent' }}
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* BACK — Full 24 FM Attributes */}
          <div
            aria-hidden={!isFlipped}
            style={{ zIndex: isFlipped ? 2 : 1 }}
            className={`card-face card-back flex flex-col justify-between overflow-hidden ${
              isFlipped ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
          >
            <div className="h-1.5 w-full flex shrink-0">
              <div className="flex-[3]" style={{ backgroundColor: primary }} />
              <div className="flex-1" style={{ backgroundColor: stripe }} />
            </div>

            <div className="flex-1 p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between pb-2 border-b border-[#E2E8F0]">
                  <div className="flex items-center gap-2 min-w-0">
                    <ClubMiniCrest code={club.code} primary={primary} secondary={stripe} />
                    <div className="min-w-0">
                      <div className="font-display font-bold text-base text-[#0F172A] truncate leading-tight">
                        {fullName}
                      </div>
                      <div className="text-[10px] text-[#64748B] font-mono-num">
                        {player.position} · {dict.roles[player.role]} · #{player.jerseyNumber}
                      </div>
                    </div>
                  </div>
                  <span
                    className="px-2 py-0.5 rounded-lg font-display font-bold text-base text-white leading-tight"
                    style={{ backgroundColor: primary }}
                  >
                    {ovr}
                  </span>
                </div>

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
                        aria-pressed={active}
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveGroupIdx(idx);
                        }}
                        style={
                          active
                            ? {
                                backgroundColor: '#FFFFFF',
                                color: primary,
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

                <div className="mt-2.5 text-[10.5px] font-semibold text-[#334155]">
                  {currentGroup.groupTitle}
                </div>

                <div className="mt-1.5 space-y-2">
                  {currentGroup.rows.map((row) => (
                    <div key={row.key}>
                      <div className="flex items-center justify-between text-[11px] mb-0.5">
                        <span className="text-[#475569] truncate">{row.label}</span>
                        <span className="font-mono-num font-semibold text-[#0F172A]">
                          {row.value}
                        </span>
                      </div>
                      <div className="w-full h-[3px] rounded-full bg-[#E2E8F0] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{ width: `${row.value}%`, backgroundColor: primary }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-2.5 border-t border-[#E2E8F0] space-y-1.5 text-[11px]">
                <div className="flex items-center justify-between">
                  <span className="text-[#64748B]">{dict.ui.potentialLabel}</span>
                  <span className="inline-flex items-center gap-2">
                    <PotentialCapsules minLevel={potCapsules} accentColor={primary} />
                    <span className="font-mono-num font-semibold text-[#0F172A]">
                      {player.scouting.potentialCeilingRange[0]}–
                      {player.scouting.potentialCeilingRange[1]}
                    </span>
                  </span>
                </div>
                <div className="flex items-center justify-between text-[10px] font-mono-num text-[#64748B]">
                  <span>
                    {player.currentSeasonStats.gamesPlayed} GP · {player.currentSeasonStats.goals} G
                    · {player.currentSeasonStats.assists} A
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsFlipped(false);
                    }}
                    aria-label={dict.ui.flipToFront}
                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-slate-200/70 text-[#475569] cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" strokeWidth={1.7} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface AttributeCardProposalsProps {
  samplePlayer: SkaterPlayer;
  clubs: readonly ClubThemePreview[];
  selectedClubId: string;
  onSelectClub: (clubId: string) => void;
  language: SupportedLanguage;
  artMode: CardArtMode;
}

export function AttributeCardProposals({
  samplePlayer,
  clubs,
  selectedClubId,
  onSelectClub,
  language,
  artMode,
}: AttributeCardProposalsProps) {
  const activeClub = clubs.find((c) => c.id === selectedClubId) ?? clubs[0];

  return (
    <section data-testid="attribute-proposals-section" className="space-y-6">
      <div className="surface-panel p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-xl text-[#0F172A]">
            {language === 'cs'
              ? 'Atributové karty s klubovou identitou — 5 návrhů'
              : 'Club-Accented Attribute Cards — 5 Proposals'}
          </h2>
          <p className="text-xs text-[#64748B] mt-1">
            {language === 'cs'
              ? 'Jemné barevné prvky podle aktivního klubu. Přepni si nahoře Radar / Dres nebo klikni na paletu klubu níže a okamžitě uvidíš změnu na všech 5 kartách.'
              : 'Subtle club-identity accents reacting live to your selected club palette, Radar / Jersey toggle, and 3D flip.'}
          </p>
        </div>

        {/* 1-click club color preview strip */}
        <div className="flex flex-wrap items-center gap-1.5">
          {clubs.map((c) => {
            const active = c.id === activeClub.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => onSelectClub(c.id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-2 border cursor-pointer transition-all ${
                  active
                    ? 'bg-white border-slate-900/25 text-[#0F172A] shadow-xs font-semibold'
                    : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                <span
                  className="w-3 h-3 rounded-full shrink-0 border border-black/10"
                  style={{
                    background: `linear-gradient(135deg, ${c.primaryColor} 50%, ${getClubStripeColor(c)} 50%)`,
                  }}
                />
                <span>{c.code}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* NEW: Radar-Hero + Corner Logo & Mini Jersey (C4, C5, C6) */}
      <div data-testid="combined-c-showcase" className="space-y-6 pb-2">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-2.5">
              <span
                className="px-2 py-0.5 rounded-md font-mono-num text-xs font-bold text-white"
                style={{ backgroundColor: activeClub.primaryColor }}
              >
                C · RADAR HERO
              </span>
              <h3 className="font-display font-bold text-lg text-[#0F172A]">
                {language === 'cs'
                  ? 'Radar uprostřed · Logo klubu a mini dres v rozích (C4–C6)'
                  : 'Radar Hero · Corner Club Crest & Mini Jersey (C4–C6)'}
              </h3>
            </div>
            <span className="text-xs text-[#64748B]">
              {language === 'cs'
                ? 'Čistý radar bez vodoznaku · Menší kompaktní dres v rohu'
                : 'Clean radar without watermark · Compact corner mini jersey'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {COMBINED_C_CORNER_LAYOUTS.map((meta) => (
              <div key={meta.layout} className="surface-panel p-5 flex flex-col justify-between gap-4">
                <div className="flex items-center gap-2 pb-3 border-b border-[#E2E8F0]">
                  <span
                    className="px-2 py-0.5 rounded-md font-mono-num text-xs font-bold text-white shrink-0"
                    style={{ backgroundColor: activeClub.primaryColor }}
                  >
                    {meta.badge}
                  </span>
                  <h4 className="font-display font-bold text-base text-[#0F172A]">
                    {language === 'cs' ? meta.titleCs : meta.titleEn}
                  </h4>
                </div>

                <CombinedPrismCard
                  layout={meta.layout}
                  player={samplePlayer}
                  club={activeClub}
                  language={language}
                />

                <p className="text-xs text-[#64748B] leading-relaxed text-center">
                  {language === 'cs' ? meta.noteCs : meta.noteEn}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Preserved C1–C3 Duo Showcase */}
        <div className="space-y-4 pt-3 border-t border-[#E2E8F0]">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <h3 className="font-display font-bold text-base text-[#334155]">
              {language === 'cs'
                ? 'Předchozí kombinace C1–C3 (bez vodoznaku za radarem)'
                : 'Earlier C1–C3 Combinations (clean radar without watermark)'}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {COMBINED_C_LAYOUTS.map((meta) => (
              <div key={meta.layout} className="surface-panel p-5 flex flex-col justify-between gap-4">
                <div className="flex items-center gap-2 pb-3 border-b border-[#E2E8F0]">
                  <span
                    className="px-2 py-0.5 rounded-md font-mono-num text-xs font-bold text-white shrink-0"
                    style={{ backgroundColor: activeClub.primaryColor }}
                  >
                    {meta.badge}
                  </span>
                  <h4 className="font-display font-bold text-base text-[#0F172A]">
                    {language === 'cs' ? meta.titleCs : meta.titleEn}
                  </h4>
                </div>

                <CombinedPrismCard
                  layout={meta.layout}
                  player={samplePlayer}
                  club={activeClub}
                  language={language}
                />

                <p className="text-xs text-[#64748B] leading-relaxed text-center">
                  {language === 'cs' ? meta.noteCs : meta.noteEn}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Preserved Archive: All 5 original proposals A–E */}
      <div className="pt-4 border-t border-[#E2E8F0] space-y-4">
        <div className="px-1">
          <h3 className="font-display font-bold text-base text-[#334155]">
            {language === 'cs'
              ? 'Zachovaný archiv — všech 5 původních stylů (A–E)'
              : 'Preserved Archive — All 5 Original Proposals (A–E)'}
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {ATTRIBUTE_CARD_VARIANTS.map((meta) => (
            <div key={meta.id} className="surface-panel p-5 flex flex-col justify-between gap-4">
              <div className="flex items-center gap-2 pb-3 border-b border-[#E2E8F0]">
                <span
                  className="w-6 h-6 rounded-md font-mono-num text-xs font-bold text-white flex items-center justify-center shrink-0"
                  style={{ backgroundColor: activeClub.primaryColor }}
                >
                  {meta.badge}
                </span>
                <h3 className="font-display font-bold text-base text-[#0F172A]">
                  {language === 'cs' ? meta.titleCs : meta.titleEn}
                </h3>
              </div>

              <ProposalCardItem
                variant={meta.id}
                player={samplePlayer}
                club={activeClub}
                language={language}
                artMode={artMode}
              />

              <p className="text-xs text-[#64748B] leading-relaxed text-center">
                {language === 'cs' ? meta.noteCs : meta.noteEn}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
