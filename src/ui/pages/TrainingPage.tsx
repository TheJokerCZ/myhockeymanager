import { useState } from 'react';
import { ThumbsDown, ThumbsUp } from 'lucide-react';
import {
  GOALIE_ATTRIBUTE_GROUPS,
  SKATER_ATTRIBUTE_GROUPS,
  computePlayerOvr,
} from '../../engine';
import type { GoalieAttributes, SkaterAttributes, TrainingFocus } from '../../engine';
import { getDictionary } from '../../i18n';
import { useGameStore } from '../../store/useGameStore';
import type { WeeklyPlanMode } from '../../store/useGameStore';
import { usePreferencesStore } from '../../store/usePreferencesStore';

const FOCUS_TO_GROUP: Record<TrainingFocus, string> = {
  SKATING: 'skating',
  SHOOTING: 'shooting',
  PASSING: 'passing',
  DEFENSE: 'defense',
  PHYSICAL: 'physical',
  IQ: 'iq',
  GOALIE_REFLEXES: 'reflexes',
  GOALIE_POSITIONING: 'positioning',
  ROLE_RETRAIN: 'iq',
};

export function TrainingPage() {
  const {
    trainingTab,
    players,
    weeklyPlan,
    setWeeklyPlan,
    setPlayerTrainingFocus,
    praiseOrCriticizePlayer,
  } = useGameStore();
  const { language } = usePreferencesStore();
  const dict = getDictionary(language);
  const isCs = language === 'cs';

  const roster = players.filter((p) => p.playingTeamId === 'oilmen');
  const [selectedId, setSelectedId] = useState(roster[0]?.id ?? players[0].id);
  const activePlayer = roster.find((p) => p.id === selectedId) ?? roster[0] ?? players[0];

  if (trainingTab === 'individual') {
    const groups =
      activePlayer.position === 'G'
        ? GOALIE_ATTRIBUTE_GROUPS.map((g) => ({
            key: g.groupKey,
            title: dict.goalieGroupNames[g.groupKey],
            rows: g.attributes.map((k) => ({
              key: k,
              label: dict.goalieAttributes[k],
              val: (activePlayer.attributes as GoalieAttributes)[k],
            })),
          }))
        : SKATER_ATTRIBUTE_GROUPS.map((g) => ({
            key: g.groupKey,
            title: dict.skaterGroupNames[g.groupKey],
            rows: g.attributes.map((k) => ({
              key: k,
              label: dict.skaterAttributes[k],
              val: (activePlayer.attributes as SkaterAttributes)[k],
            })),
          }));

    const focusOptions: TrainingFocus[] =
      activePlayer.position === 'G'
        ? ['GOALIE_REFLEXES', 'GOALIE_POSITIONING', 'IQ', 'ROLE_RETRAIN']
        : ['SKATING', 'SHOOTING', 'PASSING', 'DEFENSE', 'PHYSICAL', 'IQ', 'ROLE_RETRAIN'];

    const trainedGroup = FOCUS_TO_GROUP[activePlayer.trainingFocus];

    return (
      <div className="p-3 max-w-[1760px] mx-auto grid grid-cols-1 xl:grid-cols-[360px_minmax(0,1fr)] gap-3 items-start">
        <div className="fm-panel overflow-hidden">
          <div className="fm-panel-header">
            <span className="fm-panel-title">{isCs ? 'Kádr — hodnocení tréninku' : 'Training Ratings'}</span>
            <span className="font-mono-num text-[10px] text-[#7d8797]">{roster.length} hráčů</span>
          </div>
          <div className="max-h-[640px] overflow-y-auto">
            {roster.map((pl) => {
              const tRat = Math.min(9.5, +(6.8 + (pl.morale - 80) * 0.08 + (pl.stamina - 85) * 0.05).toFixed(2));
              return (
                <div
                  key={pl.id}
                  className={`flex items-center justify-between gap-2 px-3 py-2 border-b border-white/5 cursor-pointer ${
                    pl.id === activePlayer.id ? 'bg-white/10' : 'hover:bg-white/5'
                  }`}
                  onClick={() => setSelectedId(pl.id)}
                >
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-white text-xs truncate">
                      #{pl.jerseyNumber} {pl.firstName[0]}. {pl.lastName}
                    </div>
                    <div className="font-mono-num text-[10px] text-[#7d8797] truncate">
                      {pl.position} · {dict.trainingFocuses[pl.trainingFocus]}
                    </div>
                  </div>
                  <span className={`rating-pill ${tRat >= 7.5 ? 'rating-good' : 'rating-mid'}`}>{tRat.toFixed(2)}</span>
                  <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      className="btn-icon w-6 h-6 text-emerald-400"
                      title={isCs ? 'Pochválit' : 'Praise'}
                      onClick={() => praiseOrCriticizePlayer(pl.id, 3)}
                    >
                      <ThumbsUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      className="btn-icon w-6 h-6 text-rose-400"
                      title={isCs ? 'Vytknout' : 'Criticize'}
                      onClick={() => praiseOrCriticizePlayer(pl.id, -2)}
                    >
                      <ThumbsDown className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="fm-panel p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10">
            <div>
              <h2 className="font-fm-display text-2xl font-bold text-white m-0">
                #{activePlayer.jerseyNumber} {activePlayer.firstName} {activePlayer.lastName}
              </h2>
              <div className="text-xs text-[#9aa2b1] mt-0.5">
                {activePlayer.position} · {dict.roles[activePlayer.role]} · OVR {computePlayerOvr(activePlayer.position, activePlayer.role, activePlayer.attributes)} · Morálka {activePlayer.morale}%
              </div>
            </div>

            <div className="min-w-[260px]">
              <label className="block text-[10px] text-[#7d8797] mb-1 uppercase tracking-wider">
                {dict.ui.trainingFocusLabel}
              </label>
              <select
                value={activePlayer.trainingFocus}
                onChange={(e) => setPlayerTrainingFocus(activePlayer.id, e.target.value as TrainingFocus)}
                className="w-full h-8 px-2.5 rounded bg-[#0e1116] border border-amber-400/50 text-white text-xs"
              >
                {focusOptions.map((opt) => (
                  <option key={opt} value={opt}>{dict.trainingFocuses[opt]}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {groups.map((g) => (
              <div key={g.key}>
                <div className="attr-group-title">
                  <span>{g.title}</span>
                  {g.key === trainedGroup ? (
                    <span className="text-[9.5px] font-mono-num text-amber-300 font-bold">
                      {isCs ? 'TRÉNOVÁNO' : 'FOCUS'}
                    </span>
                  ) : null}
                </div>
                {g.rows.map((r) => (
                  <div key={r.key} className={`attr-row ${g.key === trainedGroup ? 'is-trained' : ''}`}>
                    <span>{r.label}</span>
                    <span className={`attr-val ${r.val >= 90 ? 'val-elite' : r.val >= 80 ? 'val-high' : r.val >= 68 ? 'val-mid' : 'val-low'}`}>
                      {r.val}
                    </span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Team Schedule & Tactical Effectiveness
  const modeLabels: Array<[WeeklyPlanMode, string]> = [
    ['intense', isCs ? 'Intenzivní růst' : 'Intense'],
    ['balanced', isCs ? 'Vyvážený' : 'Balanced'],
    ['recovery', isCs ? 'Regenerace' : 'Recovery'],
    ['special', isCs ? 'Přesilovky & Video' : 'PP / Video'],
  ];

  return (
    <div className="p-3 max-w-[1760px] mx-auto space-y-3">
      <div className="fm-panel p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-white/10">
          <div>
            <div className="fm-panel-title">{isCs ? 'Taktická efektivita týmu' : 'Tactical Effectiveness'}</div>
            <div className="text-xs text-[#7d8797] mt-0.5">
              {isCs ? 'Souhrnný ukazatel připravenosti kádru na zápasy' : 'Squad comprehension and readiness'}
            </div>
          </div>
          <div className="font-fm-display text-4xl font-bold text-white leading-none">86 <span className="text-sm font-normal text-[#7d8797]">/ 100</span></div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            [isCs ? 'Osvojení systému 5v5' : '5v5 System', 84, '#34d399'],
            [isCs ? 'Speciální týmy (PP/PK)' : 'Special Teams', 91, '#38bdf8'],
            [isCs ? 'Důvěra kabiny' : 'Buy-In', 88, '#eab308'],
            [isCs ? 'Analýza příštího soupeře' : 'Opposition Prep', 81, '#e05a2b'],
          ].map(([label, val, col]) => (
            <div key={label as string} className="p-3 rounded bg-[#101319] border border-white/10">
              <div className="text-[11px] text-[#9aa2b1]">{label as string}</div>
              <div className="font-fm-display text-3xl font-bold text-white my-1">{val as number}</div>
              <div className="bar-track"><div className="bar-fill" style={{ width: `${val}%`, backgroundColor: col as string }} /></div>
            </div>
          ))}
        </div>
      </div>

      <div className="fm-panel p-4">
        <div className="fm-panel-title mb-3">{isCs ? 'Plán na příští 4 týdny' : '4-Week Schedule'}</div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
          {weeklyPlan.map((mode, idx) => (
            <div key={idx} className="p-3 rounded bg-[#101319] border border-white/10 space-y-2.5">
              <div className="flex justify-between text-xs font-bold text-white">
                <span>{isCs ? `Týden ${idx + 1}` : `Week ${idx + 1}`}</span>
                <span className="font-mono-num text-[10px] text-[#7d8797]">{[3, 2, 4, 3][idx]} {isCs ? 'zápasy' : 'games'}</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {modeLabels.map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setWeeklyPlan(idx, k)}
                    className={`btn-flat h-7 text-[10.5px] ${mode === k ? 'is-active' : ''}`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
