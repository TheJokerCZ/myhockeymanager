import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  Eye,
  HeartPulse,
  PlusCircle,
  AlertCircle,
  ArrowLeftRight,
} from 'lucide-react';
import {
  GOALIE_ATTRIBUTE_GROUPS,
  SKATER_ATTRIBUTE_GROUPS,
  computeCardSummaryMetrics,
  computePlayerOvr,
} from '../../engine';
import type { GoalieAttributes, PlayerRole, SkaterAttributes } from '../../engine';
import { getDictionary } from '../../i18n';
import { getPlayerEditorialMeta, ROLE_KEY_ATTRIBUTES } from '../../data/fm27WorldData';
import { useGameStore } from '../../store/useGameStore';
import { usePreferencesStore } from '../../store/usePreferencesStore';
import { ClubCrest } from '../brand/ClubCrest';
import { CardJerseyArt } from '../cards/CardJerseyArt';
import { CardRadarArt } from '../cards/CardRadarArt';
import { FlagBadge } from '../cards/FlagBadge';
import { PlayerCard } from '../cards/PlayerCard';
import { PotentialCapsules } from '../cards/PotentialCapsules';

function attrTone(v: number): string {
  if (v >= 90) return 'val-elite';
  if (v >= 80) return 'val-high';
  if (v >= 68) return 'val-mid';
  return 'val-low';
}

function ratingPillCls(v: number): string {
  if (v >= 8.2) return 'rating-elite';
  if (v >= 7.2) return 'rating-good';
  if (v >= 6.4) return 'rating-mid';
  return 'rating-poor';
}

function MiniRinkPositions({ position }: { position: string }) {
  const dots: Array<[string, number, number]> = [
    ['G', 32, 62],
    ['LD', 76, 36],
    ['RD', 76, 88],
    ['LW', 174, 28],
    ['C', 182, 62],
    ['RW', 174, 96],
  ];
  return (
    <div className="bg-[#0f1319] border border-white/10 rounded p-2">
      <svg viewBox="0 0 240 124" className="w-full block">
        <rect x="4" y="4" width="232" height="116" rx="22" fill="#131922" stroke="rgba(255,255,255,0.14)" strokeWidth="1.2" />
        <line x1="120" y1="4" x2="120" y2="120" stroke="rgba(225,29,72,0.42)" strokeWidth="1.5" />
        <line x1="82" y1="4" x2="82" y2="120" stroke="rgba(56,189,248,0.35)" strokeWidth="1.5" />
        <line x1="158" y1="4" x2="158" y2="120" stroke="rgba(56,189,248,0.35)" strokeWidth="1.5" />
        <circle cx="120" cy="62" r="18" fill="none" stroke="rgba(56,189,248,0.25)" strokeWidth="1" />
        {dots.map(([pos, x, y]) => {
          const active = pos === position;
          return (
            <g key={pos}>
              <circle
                cx={x}
                cy={y}
                r={active ? 11 : 9}
                fill={active ? '#22c55e' : '#252c38'}
                stroke={active ? '#bbf7d0' : '#434d60'}
                strokeWidth="1.5"
              />
              <text
                x={x}
                y={y + 3}
                textAnchor="middle"
                fill={active ? '#0b0e12' : '#8d96a6'}
                fontSize="7.5"
                fontWeight="700"
              >
                {pos}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function PolarPizzaSvg({
  items,
}: {
  items: Array<{ label: string; val: string; pct: number; color: string }>;
}) {
  const cx = 180;
  const cy = 150;
  const maxR = 102;
  const minR = 18;
  const step = (Math.PI * 2) / items.length;
  const xy = (ang: number, r: number) => [cx + Math.cos(ang) * r, cy + Math.sin(ang) * r];

  return (
    <svg viewBox="0 0 360 300" className="w-full max-w-[420px] mx-auto block">
      {[0.25, 0.5, 0.75, 1].map((t) => (
        <circle
          key={t}
          cx={cx}
          cy={cy}
          r={minR + (maxR - minR) * t}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeDasharray={t < 1 ? '3 3' : undefined}
        />
      ))}
      {items.map((item, i) => {
        const a0 = -Math.PI / 2 + i * step + 0.03;
        const a1 = -Math.PI / 2 + (i + 1) * step - 0.03;
        const r = minR + ((maxR - minR) * item.pct) / 100;
        const [x1, y1] = xy(a0, r);
        const [x2, y2] = xy(a1, r);
        const [lx, ly] = xy((a0 + a1) / 2, maxR + 24);
        const anchor = lx < cx - 12 ? 'end' : lx > cx + 12 ? 'start' : 'middle';
        return (
          <g key={item.label}>
            <path
              d={`M${cx},${cy} L${x1.toFixed(1)},${y1.toFixed(1)} A${r.toFixed(1)},${r.toFixed(1)} 0 0,1 ${x2.toFixed(1)},${y2.toFixed(1)} Z`}
              fill={item.color}
              fillOpacity={0.72}
              stroke="rgba(12,14,18,0.85)"
              strokeWidth="1"
            />
            <text x={lx} y={ly - 2} textAnchor={anchor} fill="#e2e8f0" fontSize="10.5" fontWeight="600">
              {item.val}
            </text>
            <text x={lx} y={ly + 10} textAnchor={anchor} fill="#7d8797" fontSize="9.5">
              {item.label}
            </text>
          </g>
        );
      })}
      <circle cx={cx} cy={cy} r={minR} fill="#12151b" stroke="rgba(255,255,255,0.2)" />
    </svg>
  );
}

export function SquadPage() {
  const {
    squadTab,
    playerSubTab,
    setPlayerSubTab,
    setSquadTab,
    players,
    clubs,
    activeClubId,
    selectedPlayerId,
    comparePlayerId,
    selectPlayer,
    setComparePlayerId,
    setPlayerTrainingFocus,
    movePlayerTier,
    revealPlayerScouting,
    navigate,
    showToast,
  } = useGameStore();
  const { language, cardArtMode } = usePreferencesStore();
  const dict = getDictionary(language);
  const isCs = language === 'cs';

  const [posFilter, setPosFilter] = useState<'ALL' | 'F' | 'D' | 'G'>('ALL');
  const [rosterView, setRosterView] = useState<'overview' | 'attrs' | 'stats' | 'contracts'>('overview');
  const [highlightRole, setHighlightRole] = useState<PlayerRole | null>(null);
  const [actionsOpen, setActionsOpen] = useState(false);
  const [per60Sample, setPer60Sample] = useState<'season' | 'last10' | '5v5' | 'pp'>('season');
  const [statsWidgetMode, setStatsWidgetMode] = useState<'season' | 'career'>('season');
  const [collapsedWidgets, setCollapsedWidgets] = useState<Record<string, boolean>>({});
  const [cardFlipped, setCardFlipped] = useState(false);

  const toggleWidget = (key: string) =>
    setCollapsedWidgets((prev) => ({ ...prev, [key]: !prev[key] }));

  const activeClub = clubs.find((c) => c.id === activeClubId) ?? clubs[0];
  const squadPlayers = useMemo(() => {
    const base = players.filter((p) => p.playingTeamId !== 'free_agency');
    if (posFilter === 'ALL') return base;
    if (posFilter === 'G') return base.filter((p) => p.position === 'G');
    if (posFilter === 'D') return base.filter((p) => p.position === 'LD' || p.position === 'RD');
    return base.filter((p) => p.position === 'LW' || p.position === 'C' || p.position === 'RW');
  }, [players, posFilter]);

  const activePlayer = players.find((p) => p.id === selectedPlayerId) ?? players[0];
  const comparePlayer = players.find((p) => p.id === comparePlayerId && p.id !== activePlayer.id) ?? players[1];
  const activeClubOfPlayer = clubs.find((c) => c.id === activePlayer.playingTeamId) ?? activeClub;
  const activeOvr = computePlayerOvr(activePlayer.position, activePlayer.role, activePlayer.attributes);
  const isUnscouted = !activePlayer.scouting.isFullyScouted && Boolean(activePlayer.scouting.ovrRange);
  const effectiveRole: PlayerRole = highlightRole ?? activePlayer.role;
  const roleMap = ROLE_KEY_ATTRIBUTES[effectiveRole];
  const meta = getPlayerEditorialMeta(activePlayer);

  const summary = computeCardSummaryMetrics(activePlayer.position, activePlayer.attributes);
  const radarAxes =
    summary.kind === 'skater'
      ? summary.keys.map((k) => ({ label: dict.skaterSummaryShort[k], value: summary.values[k] }))
      : summary.keys.map((k) => ({ label: dict.goalieSummaryShort[k], value: summary.values[k] }));

  const compareSummary = computeCardSummaryMetrics(comparePlayer.position, comparePlayer.attributes);
  const attrGroups =
    activePlayer.position === 'G'
      ? GOALIE_ATTRIBUTE_GROUPS.map((g) => ({
          key: g.groupKey,
          short: dict.goalieSummaryShort[g.groupKey],
          title: dict.goalieGroupNames[g.groupKey],
          rows: g.attributes.map((k) => ({
            key: k,
            label: dict.goalieAttributes[k],
            val: (activePlayer.attributes as GoalieAttributes)[k],
          })),
        }))
      : SKATER_ATTRIBUTE_GROUPS.map((g) => ({
          key: g.groupKey,
          short: dict.skaterSummaryShort[g.groupKey],
          title: dict.skaterGroupNames[g.groupKey],
          rows: g.attributes.map((k) => ({
            key: k,
            label: dict.skaterAttributes[k],
            val: (activePlayer.attributes as SkaterAttributes)[k],
          })),
        }));

  const roleChoices: PlayerRole[] =
    activePlayer.position === 'G'
      ? ['HYB', 'BTF', 'ATH']
      : activePlayer.position === 'LD' || activePlayer.position === 'RD'
        ? ['OFD', 'TWD', 'DFD']
        : ['PLM', 'SNP', 'TWF', 'PWF', 'GRN'];

  // TAB 1: ANALYTICAL ROSTER + PINNED 3D INSPECTOR
  if (squadTab === 'roster') {
    return (
      <div className="p-3 max-w-[1760px] mx-auto grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_340px] gap-3 items-start">
        <div className="fm-panel overflow-x-auto">
          <div className="fm-panel-header flex-wrap gap-2">
            <div className="seg-group">
              {(
                [
                  ['ALL', dict.ui.filterAll],
                  ['F', dict.ui.filterForwards],
                  ['D', dict.ui.filterDefense],
                  ['G', dict.ui.filterGoalies],
                ] as const
              ).map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  data-testid={`filter-pos-${k}`}
                  onClick={() => setPosFilter(k)}
                  className={`seg-btn ${posFilter === k ? 'is-active' : ''}`}
                >
                  {lbl}
                </button>
              ))}
            </div>
            <div className="seg-group">
              {(
                [
                  ['overview', isCs ? 'Přehled' : 'Overview'],
                  ['attrs', isCs ? 'Atributy (6)' : 'Attributes'],
                  ['stats', isCs ? 'Statistiky' : 'Stats'],
                  ['contracts', isCs ? 'Smlouvy' : 'Contracts'],
                ] as const
              ).map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  data-testid={`roster-view-${k}`}
                  onClick={() => setRosterView(k)}
                  className={`seg-btn ${rosterView === k ? 'is-active' : ''}`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          <table className="fm-table">
            <thead>
              <tr>
                <th>#</th>
                <th>{isCs ? 'Hráč' : 'Player'}</th>
                <th>{isCs ? 'Poz.' : 'Pos'}</th>
                <th>{isCs ? 'Role' : 'Role'}</th>
                <th>{isCs ? 'Úroveň' : 'Tier'}</th>
                {rosterView === 'overview' ? (
                  <>
                    <th className="num">OVR</th>
                    <th className="num">{isCs ? 'Věk' : 'Age'}</th>
                    <th className="num">{isCs ? 'Kond.' : 'Cond'}</th>
                    <th className="num">{isCs ? 'Morálka' : 'Morale'}</th>
                  </>
                ) : rosterView === 'attrs' ? (
                  <>
                    <th className="num">BRU/REF</th>
                    <th className="num">STŘ/POZ</th>
                    <th className="num">PŘI/KRO</th>
                    <th className="num">IQ/KLID</th>
                  </>
                ) : rosterView === 'stats' ? (
                  <>
                    <th className="num">Z</th>
                    <th className="num">G</th>
                    <th className="num">A</th>
                    <th className="num">{isCs ? 'Známka' : 'Avg Rat'}</th>
                  </>
                ) : (
                  <>
                    <th className="num">{isCs ? 'Typ' : 'Type'}</th>
                    <th className="num">{isCs ? 'Plat' : 'Cap Hit'}</th>
                    <th className="num">{isCs ? 'Roky' : 'Yrs'}</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {squadPlayers.map((pl) => {
                const ovr = computePlayerOvr(pl.position, pl.role, pl.attributes);
                const sum = computeCardSummaryMetrics(pl.position, pl.attributes);
                const vals = sum.keys.map((k) => sum.values[k as keyof typeof sum.values]);
                return (
                  <tr
                    key={pl.id}
                    className={`cursor-pointer ${pl.id === activePlayer.id ? 'is-selected' : ''}`}
                    onClick={() => {
                      selectPlayer(pl.id, false);
                      setHighlightRole(null);
                    }}
                    onDoubleClick={() => {
                      selectPlayer(pl.id, true);
                      setHighlightRole(null);
                    }}
                  >
                    <td className="font-mono-num text-[#7d8797]">{pl.jerseyNumber}</td>
                    <td>
                      <span className="inline-flex items-center gap-2">
                        <FlagBadge nation={pl.nationality} />
                        <span className="font-semibold text-white">{pl.firstName} {pl.lastName}</span>
                      </span>
                    </td>
                    <td className="font-mono-num">{pl.position}</td>
                    <td className="font-mono-num text-[#9aa2b1]">{pl.role}</td>
                    <td className="font-mono-num text-[10px] text-[#7d8797]">{pl.leagueTier}</td>
                    {rosterView === 'overview' ? (
                      <>
                        <td className="num font-bold text-white">{ovr}</td>
                        <td className="num">{pl.age}</td>
                        <td className="num text-emerald-400">{pl.stamina}%</td>
                        <td className="num">{pl.morale}%</td>
                      </>
                    ) : rosterView === 'attrs' ? (
                      <>
                        <td className={`num ${attrTone(vals[0])}`}>{vals[0]}</td>
                        <td className={`num ${attrTone(vals[1])}`}>{vals[1]}</td>
                        <td className={`num ${attrTone(vals[2])}`}>{vals[2]}</td>
                        <td className={`num ${attrTone(vals[5])}`}>{vals[5]}</td>
                      </>
                    ) : rosterView === 'stats' ? (
                      <>
                        <td className="num">{pl.currentSeasonStats.gamesPlayed}</td>
                        <td className="num">{pl.currentSeasonStats.goals}</td>
                        <td className="num">{pl.currentSeasonStats.assists}</td>
                        <td className="num">
                          <span className={`rating-pill ${ratingPillCls(pl.currentSeasonStats.averageRating)}`}>
                            {pl.currentSeasonStats.averageRating.toFixed(2)}
                          </span>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="num text-[#9aa2b1]">{pl.contract.type}</td>
                        <td className="num text-white">${(pl.contract.salaryUsd / 1_000_000).toFixed(2)}M</td>
                        <td className="num">{pl.contract.yearsRemaining}y</td>
                      </>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pinned 3D Card Inspector */}
        <aside className="fm-panel p-4 xl:sticky xl:top-[96px] space-y-3">
          <div className="flex items-center justify-between">
            <span className="fm-panel-title">{isCs ? 'Inspektor karty' : 'Card Inspector'}</span>
            <button type="button" className="btn-flat h-[22px] text-[10.5px]" onClick={() => setSquadTab('profile')}>
              {isCs ? 'Plný profil' : 'Full Profile'}
            </button>
          </div>
          <PlayerCard
            player={activePlayer}
            clubName={activeClubOfPlayer.name}
            clubCode={activeClubOfPlayer.code}
            primaryColor={activeClubOfPlayer.primaryColor}
            secondaryColor={activeClubOfPlayer.secondaryColor}
            language={language}
            artMode={cardArtMode}
            flipped={cardFlipped}
            onFlipChange={setCardFlipped}
            onTrainingFocusChange={setPlayerTrainingFocus}
            className="h-[404px] max-w-[290px]"
          />
          <button
            type="button"
            className="btn-cta-platinum w-full"
            onClick={() => {
              setHighlightRole(null);
              setSquadTab('profile');
            }}
          >
            {isCs ? 'Otevřít 24 FM atributů' : 'Open 24 FM Attributes'}
          </button>
        </aside>
      </div>
    );
  }

  // TAB 3: DEPTH CHART / ORGANIZATIONAL PYRAMID
  if (squadTab === 'depth') {
    const tiers: Array<{ key: 'PRO' | 'FARM' | 'JUNIOR'; label: string }> = [
      { key: 'PRO', label: isCs ? 'Hlavní liga (A-tým)' : 'Pro League' },
      { key: 'FARM', label: isCs ? 'Farma (Rozvoj)' : 'Farm League' },
      { key: 'JUNIOR', label: isCs ? 'Junioři U20 / Práva' : 'Juniors U20' },
    ];
    return (
      <div className="p-3 max-w-[1760px] mx-auto space-y-3">
        {tiers.map((tier) => {
          const list = players.filter((p) => p.playingTeamId !== 'free_agency' && p.leagueTier === tier.key);
          return (
            <div key={tier.key} className="fm-panel p-3.5">
              <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-3">
                <span className="fm-panel-title">{tier.label}</span>
                <span className="font-mono-num text-[11px] text-[#7d8797]">
                  {list.length} {list.length === 1 ? 'hráč' : list.length >= 2 && list.length <= 4 ? 'hráči' : 'hráčů'}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                {list.map((pl) => {
                  const ovr = computePlayerOvr(pl.position, pl.role, pl.attributes);
                  return (
                    <div key={pl.id} className="p-2.5 rounded bg-[#101319] border border-white/10 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        className="text-left min-w-0 flex-1 cursor-pointer"
                        onClick={() => {
                          selectPlayer(pl.id, true);
                          setHighlightRole(null);
                        }}
                      >
                        <div className="font-semibold text-white text-xs truncate">
                          #{pl.jerseyNumber} {pl.firstName[0]}. {pl.lastName}
                        </div>
                        <div className="font-mono-num text-[10px] text-[#7d8797]">
                          {pl.position} · {pl.role} · OVR {ovr}
                        </div>
                      </button>
                      <div className="flex gap-1 shrink-0">
                        {tier.key !== 'PRO' ? (
                          <button
                            type="button"
                            className="btn-icon w-6 h-6 border border-white/10 text-emerald-400"
                            title={isCs ? 'Povolat výše' : 'Call Up'}
                            onClick={() => movePlayerTier(pl.id, tier.key === 'JUNIOR' ? 'FARM' : 'PRO')}
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                        ) : null}
                        {tier.key !== 'JUNIOR' ? (
                          <button
                            type="button"
                            className="btn-icon w-6 h-6 border border-white/10 text-amber-400"
                            title={isCs ? 'Poslat níže' : 'Send Down'}
                            onClick={() => movePlayerTier(pl.id, tier.key === 'PRO' ? 'FARM' : 'JUNIOR')}
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  // TAB 2: FULL FM27 PLAYER PROFILE (ALL BLOCKS & WIDGETS FULLY WORKING!)
  return (
    <div className="p-3 max-w-[1760px] mx-auto space-y-3">
      {/* Player Bio Header */}
      <section className="fm-panel grid grid-cols-1 xl:grid-cols-[minmax(0,1.45fr)_310px_250px] overflow-visible">
        <div className="flex gap-3.5 p-3.5 xl:border-r border-white/10">
          <div className="w-[78px] h-[96px] rounded overflow-hidden border border-white/15 bg-[#0c0e12] shrink-0 flex items-center justify-center">
            {activePlayer.cardImageUrl ? (
              <img src={activePlayer.cardImageUrl} alt={activePlayer.lastName} className="w-full h-full object-contain" />
            ) : (
              <CardJerseyArt
                lastName={activePlayer.lastName}
                jerseyNumber={activePlayer.jerseyNumber}
                primaryColor={activeClubOfPlayer.primaryColor}
                secondaryColor={activeClubOfPlayer.secondaryColor}
                compact
              />
            )}
          </div>
          <div className="flex-1 min-w-0 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="font-mono-num px-1.5 py-0.5 rounded text-white text-[13px] font-bold"
                  style={{ backgroundColor: activeClubOfPlayer.primaryColor }}
                >
                  {activePlayer.jerseyNumber}
                </span>
                <h1 className="font-fm-display text-[28px] font-bold text-white leading-none m-0">
                  {activePlayer.firstName} {activePlayer.lastName}
                </h1>
                {/* Working Actions Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    data-testid="player-actions-btn"
                    onClick={() => setActionsOpen((o) => !o)}
                    className="btn-flat h-6 px-2 text-[11px]"
                  >
                    <span>{isCs ? 'Akce' : 'Actions'}</span>
                    <ChevronDown className="w-3 h-3" />
                  </button>
                  {actionsOpen ? (
                    <div className="popover-menu">
                      <button type="button" className="popover-item" onClick={() => { setActionsOpen(false); navigate('training', { trainingTab: 'individual' }); }}>
                        {isCs ? 'Individuální trénink' : 'Individual Training'}
                      </button>
                      <button type="button" className="popover-item" onClick={() => { setActionsOpen(false); setPlayerSubTab('card'); }}>
                        {isCs ? 'Otevřít 3D Kartu' : 'Open 3D Card'}
                      </button>
                      <button type="button" className="popover-item" onClick={() => { setActionsOpen(false); setPlayerSubTab('compare'); }}>
                        {isCs ? 'Porovnat hráče' : 'Compare Player'}
                      </button>
                      <button type="button" className="popover-item" onClick={() => { setActionsOpen(false); movePlayerTier(activePlayer.id, activePlayer.leagueTier === 'PRO' ? 'FARM' : 'PRO'); }}>
                        {activePlayer.leagueTier === 'PRO' ? (isCs ? 'Poslat na farmu' : 'Send to Farm') : (isCs ? 'Povolat do A-týmu' : 'Call Up to Pro')}
                      </button>
                    </div>
                  ) : null}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 mt-1 text-[11.5px] text-[#b7bfcd]">
                <span>{dict.roles[activePlayer.role]} ({activePlayer.position})</span>
                <span className="text-[#4b5563]">|</span>
                <span className="inline-flex items-center gap-1.5">
                  <ClubCrest clubId={activePlayer.playingTeamId} size={16} />
                  {activeClubOfPlayer.name}
                </span>
                <span className="text-[#4b5563]">|</span>
                <span className="inline-flex items-center gap-1.5">
                  <FlagBadge nation={activePlayer.nationality} />
                  {activePlayer.nationality}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 pt-2 border-t border-white/10 text-[11px]">
              <div><div className="text-[#666f7e] text-[9.5px]">{isCs ? 'Věk' : 'Age'}</div><div className="font-semibold text-[#e5e9f0]">{activePlayer.age} {dict.ui.yearsShort}</div></div>
              <div><div className="text-[#666f7e] text-[9.5px]">{isCs ? 'Smlouva' : 'Type'}</div><div className="font-mono-num font-semibold text-[#e5e9f0]">{activePlayer.contract.type}</div></div>
              <div><div className="text-[#666f7e] text-[9.5px]">{isCs ? 'Plat' : 'Wage'}</div><div className="font-mono-num font-semibold text-[#e5e9f0]">${(activePlayer.contract.salaryUsd / 1_000_000).toFixed(2)}M</div></div>
              <div><div className="text-[#666f7e] text-[9.5px]">{isCs ? 'Délka' : 'Years'}</div><div className="font-mono-num font-semibold text-[#e5e9f0]">{activePlayer.contract.yearsRemaining}y</div></div>
              <div><div className="text-[#666f7e] text-[9.5px]">{isCs ? 'Výška' : 'Height'}</div><div className="font-mono-num font-semibold text-[#e5e9f0]">{activePlayer.heightCm} cm</div></div>
              <div><div className="text-[#666f7e] text-[9.5px]">{isCs ? 'Hůl' : 'Hand'}</div><div className="font-semibold text-[#e5e9f0]">{activePlayer.handedness === 'L' ? dict.ui.leftStick : dict.ui.rightStick}</div></div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5 p-3.5 xl:border-r border-white/10 text-[11px] content-center">
          <div><div className="text-[#666f7e] text-[9.5px]">{isCs ? 'Morálka' : 'Morale'}</div><div className="text-emerald-400 font-semibold">{activePlayer.morale}%</div></div>
          <div><div className="text-[#666f7e] text-[9.5px]">{isCs ? 'Kondice' : 'Condition'}</div><div className="font-mono-num text-emerald-400 font-semibold">{activePlayer.stamina}%</div></div>
          <div><div className="text-[#666f7e] text-[9.5px]">{isCs ? 'Úroveň' : 'Tier'}</div><div className="text-[#e5e9f0] font-semibold">{activePlayer.leagueTier}</div></div>
          <div className="col-span-3">
            <div className="text-[#666f7e] text-[9.5px] mb-1">{isCs ? 'Rychlý výběr hráče' : 'Quick Player Switch'}</div>
            <select
              value={activePlayer.id}
              onChange={(e) => {
                selectPlayer(e.target.value, false);
                setHighlightRole(null);
              }}
              className="w-full h-7 px-2 rounded bg-[#0e1116] border border-white/10 text-white text-[11px]"
            >
              {players.map((pl) => (
                <option key={pl.id} value={pl.id}>
                  #{pl.jerseyNumber} {pl.firstName} {pl.lastName} ({pl.position}{pl.scouting.isFullyScouted ? '' : ' · U20'})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="p-3.5 flex flex-col justify-between bg-white/[0.015]">
          <div className="grid grid-cols-2 gap-2 text-center">
            <div>
              <div className="text-[9.5px] text-[#7d8797] uppercase">OVR</div>
              <div className="font-fm-display text-[28px] font-bold text-white leading-none">
                {isUnscouted && activePlayer.scouting.ovrRange
                  ? `${activePlayer.scouting.ovrRange[0]}–${activePlayer.scouting.ovrRange[1]}`
                  : activeOvr}
              </div>
            </div>
            <div>
              <div className="text-[9.5px] text-[#7d8797] uppercase">{isCs ? 'Potenciál' : 'Potential'}</div>
              <div className="mt-1 flex justify-center">
                <PotentialCapsules
                  minLevel={activePlayer.scouting.potentialCapsulesRange?.[0] ?? 4}
                  maxLevel={activePlayer.scouting.potentialCapsulesRange?.[1] ?? 5}
                  accentColor="#eab308"
                />
              </div>
              <div className="font-mono-num text-[9.5px] text-[#9aa2b1] mt-0.5">
                {activePlayer.scouting.potentialCeilingRange[0]}–{activePlayer.scouting.potentialCeilingRange[1]}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-4 gap-1 text-center pt-2 border-t border-white/10">
            <div><div className="font-mono-num text-[13px] font-bold text-white">{activePlayer.currentSeasonStats.gamesPlayed}</div><div className="text-[9.5px] text-[#7d8797]">Z</div></div>
            <div><div className="font-mono-num text-[13px] font-bold text-white">{activePlayer.currentSeasonStats.goals}</div><div className="text-[9.5px] text-[#7d8797]">G</div></div>
            <div><div className="font-mono-num text-[13px] font-bold text-white">{activePlayer.currentSeasonStats.assists}</div><div className="text-[9.5px] text-[#7d8797]">A</div></div>
            <div>
              <span className={`rating-pill ${ratingPillCls(activePlayer.currentSeasonStats.averageRating)}`}>
                {activePlayer.currentSeasonStats.averageRating.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Player Center Sub-View Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="seg-group">
          {(
            [
              ['attributes', isCs ? '24 Atributů & Role' : '24 Attributes & Roles'],
              ['per60', isCs ? 'Per-60 & Radar' : 'Per-60 & Radar'],
              ['card', isCs ? '3D Karta & Milníky' : '3D Card & Milestones'],
              ['compare', isCs ? 'Porovnání hráčů' : 'Compare Players'],
            ] as const
          ).map(([id, lbl]) => (
            <button
              key={id}
              type="button"
              data-testid={`player-sub-${id}`}
              onClick={() => setPlayerSubTab(id)}
              className={`seg-btn ${playerSubTab === id ? 'is-active' : ''}`}
            >
              {lbl}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="btn-flat h-7 text-[11px]"
          onClick={() => showToast(isCs ? 'Použij přepínač vpravo nahoře nebo v záložkách.' : 'Use tabs above to switch views.')}
        >
          <ArrowLeftRight className="w-3 h-3" />
          <span>{isCs ? `Role zvýraznění: ${dict.roles[effectiveRole]}` : `Role: ${dict.roles[effectiveRole]}`}</span>
        </button>
      </div>

      {/* CENTER CONTENT */}
      {playerSubTab === 'attributes' ? (
        <div className="grid grid-cols-1 xl:grid-cols-[258px_minmax(0,1fr)_270px] gap-3 items-stretch">
          {/* Left Position Map + Interactive Roles */}
          <div className="fm-panel p-3 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="fm-panel-title">{isCs ? `Pozice (${activePlayer.position})` : `Position (${activePlayer.position})`}</span>
              <button type="button" className="btn-flat h-[22px] text-[10px]" onClick={() => setPlayerSubTab('compare')}>
                {isCs ? 'Porovnat' : 'Compare'}
              </button>
            </div>
            <MiniRinkPositions position={activePlayer.position} />
            <div>
              <div className="fm-panel-title mb-1.5">{isCs ? 'Vhodnost rolí' : 'Role Suitability'}</div>
              <div className="space-y-1">
                {roleChoices.map((r) => {
                  const sel = effectiveRole === r;
                  return (
                    <button
                      key={r}
                      type="button"
                      data-testid={`role-pick-${r}`}
                      onClick={() => setHighlightRole(r)}
                      className={`w-full flex items-center justify-between px-2 py-1.5 rounded text-[11.5px] cursor-pointer border ${
                        sel ? 'bg-white/10 border-white/20 text-white font-semibold' : 'border-transparent text-[#b7bfcd] hover:bg-white/5'
                      }`}
                    >
                      <span>{dict.roles[r]}</span>
                      <span className="font-mono-num text-[10px] text-[#eab308]">{r}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            {isUnscouted ? (
              <button
                type="button"
                className="btn-cta-platinum mt-auto"
                onClick={() => revealPlayerScouting(activePlayer.id)}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{isCs ? 'Proskautovat na 100 %' : 'Complete Scouting'}</span>
              </button>
            ) : null}
          </div>

          {/* 3-Column 24-Attribute Matrix */}
          <div className="fm-panel p-3 flex flex-col justify-between">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {[0, 1, 2].map((colIdx) => (
                <div key={colIdx}>
                  {[attrGroups[colIdx * 2], attrGroups[colIdx * 2 + 1]].map((g) => {
                    const avg = Math.round(g.rows.reduce((s, r) => s + r.val, 0) / g.rows.length);
                    return (
                      <div key={g.key} className="mb-3.5">
                        <div className="attr-group-title">
                          <span>{g.title}</span>
                          <span className="font-mono-num text-[10px] text-[#7d8797]">{g.short} {avg}</span>
                        </div>
                        {g.rows.map((row) => {
                          const isKey = roleMap.key.includes(row.key);
                          const isPref = !isKey && roleMap.pref.includes(row.key);
                          return (
                            <div key={row.key} className={`attr-row ${isKey ? 'is-key' : isPref ? 'is-pref' : ''}`}>
                              <span className="truncate pr-2">{row.label}</span>
                              <span className={`attr-val ${attrTone(row.val)}`}>
                                {isUnscouted ? `${Math.max(40, row.val - 4)}–${Math.min(99, row.val + 3)}` : row.val}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10 text-[10.5px] text-[#7d8797]">
              <div className="flex items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-[2px] h-3 bg-rose-600 inline-block" />
                  {isCs ? `Klíčové (${dict.roles[effectiveRole]})` : `Key (${dict.roles[effectiveRole]})`}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-[2px] h-3 bg-sky-400 inline-block" />
                  {isCs ? 'Doporučené' : 'Preferable'}
                </span>
              </div>
              <span className="font-mono-num">1–99 · {activePlayer.role}</span>
            </div>
          </div>

          {/* Right Staff Report */}
          <div className="fm-panel flex flex-col">
            <div className="fm-panel-header">
              <span className="fm-panel-title">{isCs ? 'Posudek štábu' : 'Staff Report'}</span>
              <span className="font-mono-num text-[10.5px] text-emerald-400">{meta.pros.length} / {meta.cons.length}</span>
            </div>
            <div className="p-3 space-y-2.5 flex-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">{isCs ? 'Silné stránky' : 'Strengths'}</div>
              {meta.pros.map((x) => (
                <div key={x} className="flex gap-2 text-[11.5px] text-[#d6dce6]">
                  <PlusCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{x}</span>
                </div>
              ))}
              <div className="h-px bg-white/10 my-1" />
              <div className="text-[10px] font-bold uppercase tracking-wider text-rose-400">{isCs ? 'Slabiny' : 'Weaknesses'}</div>
              {meta.cons.map((x) => (
                <div key={x} className="flex gap-2 text-[11.5px] text-[#b7bfcd]">
                  <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                  <span>{x}</span>
                </div>
              ))}
              <div className="pt-2 border-t border-white/10">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#7d8797] mb-1">{isCs ? 'Herní rysy' : 'Traits'}</div>
                {meta.traits.map((t) => (
                  <div key={t} className="text-[11px] text-[#c7cedb]">· {t}</div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : playerSubTab === 'per60' ? (
        <div className="grid grid-cols-1 xl:grid-cols-[1.25fr_1fr] gap-3">
          <div className="fm-panel p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div>
                <div className="fm-panel-title">{isCs ? 'Hockey Per-60 Analýza' : 'Per-60 Percentile Analysis'}</div>
                <div className="text-[11px] text-[#7d8797] mt-0.5">
                  {isCs ? `Aktivní vzorek: ${per60Sample.toUpperCase()}` : `Sample: ${per60Sample.toUpperCase()}`}
                </div>
              </div>
              <div className="seg-group">
                {(
                  [
                    ['season', isCs ? 'Sezóna' : 'Season'],
                    ['last10', isCs ? 'Posl. 10' : 'Last 10'],
                    ['5v5', '5v5'],
                    ['pp', 'PP'],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    data-testid={`per60-sample-${k}`}
                    onClick={() => setPer60Sample(k)}
                    className={`seg-btn ${per60Sample === k ? 'is-active' : ''}`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>
            <PolarPizzaSvg items={meta.per60[per60Sample]} />
          </div>

          <div data-testid="profile-biometric-radar" className="fm-panel p-4 flex flex-col justify-between">
            <div className="fm-panel-title mb-2">{dict.ui.radarProfileHeading}</div>
            <div className="h-[220px] rounded bg-[#f8fafc] border border-white/10 p-2">
              <CardRadarArt
                axes={radarAxes}
                accentColor={activeClubOfPlayer.primaryColor}
                jerseyNumber={activePlayer.jerseyNumber}
                showWatermark={false}
              />
            </div>
            <div className="grid grid-cols-3 gap-2 mt-3">
              {radarAxes.map((ax) => (
                <div key={ax.label} className="p-2 rounded bg-[#101319] border border-white/10">
                  <div className="font-mono-num text-[9.5px] text-[#7d8797]">{ax.label}</div>
                  <div className={`font-mono-num text-[15px] font-bold ${attrTone(ax.value)}`}>{ax.value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : playerSubTab === 'card' ? (
        <div className="grid grid-cols-1 xl:grid-cols-[410px_minmax(0,1fr)] gap-3 items-stretch">
          <div className="fm-panel p-5 flex flex-col items-center justify-center">
            <PlayerCard
              player={activePlayer}
              clubName={activeClubOfPlayer.name}
              clubCode={activeClubOfPlayer.code}
              primaryColor={activeClubOfPlayer.primaryColor}
              secondaryColor={activeClubOfPlayer.secondaryColor}
              language={language}
              artMode={cardArtMode}
              flipped={cardFlipped}
              onFlipChange={setCardFlipped}
              onTrainingFocusChange={setPlayerTrainingFocus}
              className="h-[420px] max-w-[304px]"
            />
          </div>
          <div className="fm-panel p-5 space-y-4">
            <div>
              <div className="fm-panel-title">{isCs ? 'Milníkové edice & Evoluce' : 'Milestones & Evolution'}</div>
              <p className="text-xs text-[#7d8797] mt-1">
                {isCs
                  ? 'Každý kariérní milník ukládá historický snapshot karty do Trenérského alba.'
                  : 'Every career milestone stores a frozen snapshot in your Coach Album.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {activePlayer.milestoneEditions.length > 0 ? (
                activePlayer.milestoneEditions.map((ms) => (
                  <span key={ms} className="px-3 py-1 rounded bg-amber-500/15 border border-amber-400/35 text-amber-300 text-xs font-semibold">
                    {dict.milestones[ms]}
                  </span>
                ))
              ) : (
                <span className="text-xs text-[#7d8797]">{isCs ? 'Zatím žádné milníkové edice — čeká na play-off nebo debut.' : 'No milestone editions earned yet.'}</span>
              )}
            </div>
            <button type="button" className="btn-flat" onClick={() => navigate('album', { albumTab: 'album' })}>
              {isCs ? 'Otevřít celé Trenérské album' : 'Open Coach Album'}
            </button>
          </div>
        </div>
      ) : (
        <div className="fm-panel p-4">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="font-semibold text-white">
              {activePlayer.firstName} {activePlayer.lastName} ({activeOvr}) vs {comparePlayer.firstName} {comparePlayer.lastName} ({computePlayerOvr(comparePlayer.position, comparePlayer.role, comparePlayer.attributes)})
            </div>
            <select
              value={comparePlayer.id}
              onChange={(e) => setComparePlayerId(e.target.value)}
              className="h-8 px-2.5 rounded bg-[#0e1116] border border-white/10 text-white text-xs"
            >
              {players.filter((x) => x.id !== activePlayer.id).map((x) => (
                <option key={x.id} value={x.id}>{x.firstName} {x.lastName} ({x.position})</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <table className="fm-table">
              <thead>
                <tr>
                  <th>{isCs ? 'Kategorie' : 'Metric'}</th>
                  <th className="num">{activePlayer.lastName}</th>
                  <th className="num">{comparePlayer.lastName}</th>
                </tr>
              </thead>
              <tbody>
                {summary.keys.map((k, idx) => {
                  const vA = summary.values[k as keyof typeof summary.values];
                  const vB = compareSummary.values[compareSummary.keys[idx] as keyof typeof compareSummary.values];
                  return (
                    <tr key={k}>
                      <td>{k.toUpperCase()}</td>
                      <td className={`num ${vA >= vB ? 'text-emerald-400 font-bold' : ''}`}>{vA}</td>
                      <td className={`num ${vB > vA ? 'text-emerald-400 font-bold' : ''}`}>{vB}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div className="h-[220px] rounded bg-[#f8fafc] p-2">
              <CardRadarArt
                axes={radarAxes}
                accentColor={activeClubOfPlayer.primaryColor}
                jerseyNumber={activePlayer.jerseyNumber}
                showWatermark={false}
              />
            </div>
          </div>
        </div>
      )}

      {/* Bottom 4 Collapsible & Switchable FM27 Widgets */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-[220px_260px_290px_minmax(0,1fr)] gap-3 items-start">
        <div className="fm-widget">
          <button type="button" className="fm-widget-head" onClick={() => toggleWidget('fitness')}>
            <span>{isCs ? 'Kondice & Zátěž' : 'Fitness'}</span>
            {collapsedWidgets.fitness ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
          {!collapsedWidgets.fitness ? (
            <div className="p-3 flex items-center justify-between">
              <div>
                <div className="text-emerald-400 font-bold text-xs flex items-center gap-1.5">
                  <HeartPulse className="w-3.5 h-3.5" /> {isCs ? 'Výborná' : 'Excellent'}
                </div>
                <div className="text-[10.5px] text-[#7d8797] mt-1">{isCs ? 'Únava nízká' : 'Low fatigue'}</div>
              </div>
              <span className="font-mono-num text-lg font-bold text-white">{activePlayer.stamina}%</span>
            </div>
          ) : null}
        </div>

        <div className="fm-widget">
          <button type="button" className="fm-widget-head" onClick={() => toggleWidget('tactical')}>
            <span>{isCs ? 'Taktická efektivita' : 'Tactical Fit'}</span>
            {collapsedWidgets.tactical ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
          {!collapsedWidgets.tactical ? (
            <div className="p-3 flex items-center gap-3.5">
              <div className="font-fm-display text-4xl font-bold text-white leading-none">88</div>
              <div className="flex-1 text-[11px] space-y-0.5">
                <div className="flex justify-between"><span className="text-[#7d8797]">{isCs ? 'Systém' : 'System'}</span><span className="font-mono-num text-white">92</span></div>
                <div className="flex justify-between"><span className="text-[#7d8797]">{isCs ? 'Role' : 'Role'}</span><span className="font-mono-num text-emerald-400">95</span></div>
                <div className="flex justify-between"><span className="text-[#7d8797]">{isCs ? 'Chemie' : 'Chem'}</span><span className="font-mono-num text-emerald-400">+5</span></div>
              </div>
            </div>
          ) : null}
        </div>

        <div className="fm-widget">
          <button type="button" className="fm-widget-head" onClick={() => toggleWidget('last5')}>
            <span>{isCs ? 'Posledních 5 zápasů' : 'Last 5 Matches'}</span>
            {collapsedWidgets.last5 ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
          {!collapsedWidgets.last5 ? (
            <div className="p-3 grid grid-cols-5 gap-1.5 text-center">
              {meta.last5.map((m, i) => (
                <div key={i} className="flex flex-col items-center gap-1">
                  <ClubCrest clubId={m.opp} size={21} />
                  <span className="font-mono-num text-[9.5px] text-[#9aa2b1]">{m.score}</span>
                  <span className={`rating-pill ${ratingPillCls(m.rat)} w-9 h-4 text-[9.5px]`}>{m.rat.toFixed(1)}</span>
                </div>
              ))}
            </div>
          ) : null}
        </div>

        <div className="fm-widget">
          <div className="flex items-center justify-between px-2.5 py-1 border-b border-white/10 bg-[#1b1f27]">
            <div className="seg-group">
              <button
                type="button"
                data-testid="stats-widget-season"
                onClick={() => setStatsWidgetMode('season')}
                className={`seg-btn h-5 text-[10px] ${statsWidgetMode === 'season' ? 'is-active' : ''}`}
              >
                {isCs ? 'Sezónní' : 'Season stats'}
              </button>
              <button
                type="button"
                data-testid="stats-widget-career"
                onClick={() => setStatsWidgetMode('career')}
                className={`seg-btn h-5 text-[10px] ${statsWidgetMode === 'career' ? 'is-active' : ''}`}
              >
                {isCs ? 'Kariérní' : 'Career stats'}
              </button>
            </div>
            <button type="button" className="btn-icon w-5 h-5" onClick={() => toggleWidget('stats')}>
              {collapsedWidgets.stats ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>
          {!collapsedWidgets.stats ? (
            <div className="overflow-x-auto">
              <table className="fm-table">
                <thead>
                  <tr>
                    <th>{statsWidgetMode === 'season' ? (isCs ? 'Soutěž' : 'Comp') : (isCs ? 'Sezóna' : 'Season')}</th>
                    <th className="num">Z</th>
                    <th className="num">{activePlayer.position === 'G' ? 'V' : 'G'}</th>
                    <th className="num">{activePlayer.position === 'G' ? 'SV%' : 'A'}</th>
                    <th className="num">{activePlayer.position === 'G' ? 'GAA' : 'B'}</th>
                  </tr>
                </thead>
                <tbody>
                  {statsWidgetMode === 'season' ? (
                    <tr>
                      <td>{activePlayer.currentSeasonStats.seasonLabel}</td>
                      <td className="num">{activePlayer.currentSeasonStats.gamesPlayed}</td>
                      <td className="num">{activePlayer.position === 'G' ? '8' : activePlayer.currentSeasonStats.goals}</td>
                      <td className="num">{activePlayer.position === 'G' ? `${(activePlayer.currentSeasonStats.savePct ?? 92).toFixed(1)}%` : activePlayer.currentSeasonStats.assists}</td>
                      <td className="num font-bold text-white">{activePlayer.position === 'G' ? (activePlayer.currentSeasonStats.gaa ?? 2.2).toFixed(2) : activePlayer.currentSeasonStats.goals + activePlayer.currentSeasonStats.assists}</td>
                    </tr>
                  ) : (
                    meta.careerRows.map((cr) => (
                      <tr key={cr.s}>
                        <td className="font-mono-num">{cr.s} ({cr.tm})</td>
                        <td className="num">{cr.gp}</td>
                        <td className="num">{activePlayer.position === 'G' ? cr.w : cr.g}</td>
                        <td className="num">{activePlayer.position === 'G' ? cr.sv : cr.a}</td>
                        <td className="num font-bold text-white">{activePlayer.position === 'G' ? cr.gaa : cr.pts}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}
