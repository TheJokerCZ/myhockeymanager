import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { computePlayerOvr } from '../../engine';
import type { Player } from '../../engine';
import { useGameStore } from '../../store/useGameStore';
import { usePreferencesStore } from '../../store/usePreferencesStore';
import { CardJerseyArt } from '../cards/CardJerseyArt';

function calcForwardChem(line: Player[]): { score: number; label: string } {
  const roles = line.map((p) => p.role);
  const has = (r: string) => roles.includes(r as Player['role']);
  const unique = new Set(roles).size;
  if (has('PLM') && has('SNP') && (has('PWF') || has('TWF'))) return { score: 5, label: 'Elitní trojúhelník' };
  if (has('PLM') && has('SNP')) return { score: 4, label: 'Vysoká synergie' };
  if (has('GRN') && has('TWF') && roles.filter((r) => r === 'GRN').length === 2) return { score: 4, label: 'Checking lajna' };
  if (unique === 3) return { score: 3, label: 'Vyvážená formace' };
  if (unique === 2) return { score: 1, label: 'Průměrná vazba' };
  return { score: -2, label: 'Jednorozměrná lajna' };
}

function calcDefenseChem(pair: Player[]): { score: number; label: string } {
  const roles = pair.map((p) => p.role);
  if (roles.includes('OFD') && roles.includes('DFD')) return { score: 4, label: 'Ideální pár (OFD+DFD)' };
  if (roles[0] === 'TWD' && roles[1] === 'TWD') return { score: 3, label: 'Univerzální pár' };
  if (roles.includes('OFD') && roles.includes('TWD')) return { score: 2, label: 'Ofenzivní pár' };
  if (roles.includes('DFD') && roles.includes('TWD')) return { score: 2, label: 'Defenzivní pár' };
  if (roles[0] === 'OFD' && roles[1] === 'OFD') return { score: -3, label: 'Riziko propadání' };
  return { score: 0, label: 'Pasivní rozehrávka' };
}

export function TacticsPage() {
  const {
    tacticsTab,
    setTacticsTab,
    lineup,
    players,
    clubs,
    activeClubId,
    swap5v5Slots,
    swapUnitSlot,
    setCaptain,
    resetOptimalLineup,
  } = useGameStore();
  const { language } = usePreferencesStore();
  const isCs = language === 'cs';
  const club = clubs.find((c) => c.id === activeClubId) ?? clubs[0];

  const [swap5, setSwap5] = useState<{ group: 'forwards' | 'defense'; li: number; si: number } | null>(null);
  const [swapUnit, setSwapUnit] = useState<{ unit: 'pp1' | 'pp2' | 'pk1' | 'pk2' | 'ot1' | 'ot2' | 'shootout'; idx: number } | null>(null);
  const [forecheck, setForecheck] = useState('2-1-2 Aktivní tlak');
  const [neutralZone, setNeutralZone] = useState('1-3-1 Zahuštěná modrá');
  const [defenseZone, setDefenseZone] = useState('Zónová obrana + čistý slot');

  const getP = (id: string) => players.find((p) => p.id === id) ?? players[0];

  const renderSlotCard = (
    p: Player,
    selected: boolean,
    onClick: () => void,
    badge?: string,
    slotLabel?: string,
    reactKey?: string,
  ) => {
    const ovr = computePlayerOvr(p.position, p.role, p.attributes);
    return (
      <button
        key={reactKey ?? `${p.id}-${slotLabel ?? badge ?? ''}`}
        type="button"
        onClick={onClick}
        className={`line-slot w-full text-left ${selected ? 'is-swap-selected' : ''}`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 shrink-0">
            <CardJerseyArt
              lastName={p.lastName}
              jerseyNumber={p.jerseyNumber}
              primaryColor={club.primaryColor}
              secondaryColor={club.secondaryColor}
              compact
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              {slotLabel ? <span className="font-mono-num text-[9px] text-sky-400 font-bold">{slotLabel}</span> : null}
              <span className="text-[11.5px] font-semibold text-white truncate">
                {p.firstName[0]}. {p.lastName}
              </span>
              {badge ? (
                <span className="font-mono-num text-[8.5px] px-1 rounded bg-emerald-500/20 text-emerald-300 font-bold">
                  {badge}
                </span>
              ) : null}
              {lineup.captain === p.id ? (
                <span className="font-mono-num text-[8.5px] px-1 rounded bg-amber-500/25 text-amber-300 font-bold">
                  C
                </span>
              ) : null}
            </div>
            <div className="font-mono-num text-[9.5px] text-[#7d8797]">
              {p.position} · {p.role} · {p.handedness} · {p.stamina}%
            </div>
          </div>
        </div>
        <span className={`font-fm-display text-xl font-bold leading-none ${ovr >= 86 ? 'text-amber-400' : 'text-[#e5e9f0]'}`}>
          {ovr}
        </span>
      </button>
    );
  };

  const handle5v5Click = (group: 'forwards' | 'defense', li: number, si: number) => {
    if (!swap5) {
      setSwap5({ group, li, si });
    } else if (swap5.group === group) {
      swap5v5Slots(group, swap5.li, swap5.si, li, si);
      setSwap5(null);
    } else {
      setSwap5({ group, li, si });
    }
  };

  const handleUnitClick = (
    unit: 'pp1' | 'pp2' | 'pk1' | 'pk2' | 'ot1' | 'ot2' | 'shootout',
    idx: number,
  ) => {
    if (!swapUnit) {
      setSwapUnit({ unit, idx });
    } else if (swapUnit.unit === unit) {
      swapUnitSlot(unit, swapUnit.idx, idx);
      setSwapUnit(null);
    } else {
      setSwapUnit({ unit, idx });
    }
  };

  return (
    <div className="p-3 max-w-[1760px] mx-auto grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_320px] gap-3 items-start">
      <div className="fm-panel p-3.5 space-y-3">
        {/* Top Formation Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
          <div className="seg-group">
            {(
              [
                ['5v5', isCs ? 'Hra 5 na 5' : '5v5 Lines'],
                ['pp', isCs ? 'Přesilovky (PP1 / PP2)' : 'Power Play'],
                ['pk', isCs ? 'Oslabení (PK1 / PK2)' : 'Penalty Kill'],
                ['ot', isCs ? 'Prodloužení 3v3 & Nájezdy' : '3v3 OT & Shootout'],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                data-testid={`tactics-mode-${k}`}
                onClick={() => {
                  setTacticsTab(k);
                  setSwap5(null);
                  setSwapUnit(null);
                }}
                className={`seg-btn ${tacticsTab === k ? 'is-active' : ''}`}
              >
                {lbl}
              </button>
            ))}
          </div>

          <button type="button" className="btn-flat" onClick={() => { resetOptimalLineup(); setSwap5(null); setSwapUnit(null); }}>
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isCs ? 'Obnovit optimální sestavu' : 'Reset Optimal'}</span>
          </button>
        </div>

        {/* DISTINCT BOARD 1: 5v5 */}
        {tacticsTab === '5v5' ? (
          <div data-testid="tactics-board-5v5" className="space-y-3">
            <div className="text-[11px] text-[#7d8797]">
              {swap5
                ? (isCs ? 'Vyber druhého hráče ve stejné řadě (Útok / Obrana) pro prohození.' : 'Select second player to swap.')
                : (isCs ? 'Klikni na dva hráče pro prohození a okamžitý přepočet chemie lajny.' : 'Click two players to swap and recalculate chemistry.')}
            </div>
            <div className="space-y-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#7d8797]">{isCs ? 'Útočné formace' : 'Forward Lines'}</div>
              {lineup.forwards.map((ids, li) => {
                const linePlayers = ids.map(getP);
                const chem = calcForwardChem(linePlayers);
                const color = chem.score >= 4 ? '#34d399' : chem.score >= 2 ? '#38bdf8' : chem.score >= 0 ? '#eab308' : '#f87171';
                return (
                  <div
                    key={li}
                    className="p-2.5 rounded bg-[#13161d] border border-white/10"
                    style={{ boxShadow: `inset 2px 0 0 ${color}` }}
                  >
                    <div className="flex justify-between text-[10.5px] mb-1.5">
                      <span className="font-bold text-[#d6dce6]">{li + 1}. {isCs ? 'ÚTOK' : 'LINE'} <span className="text-[#666f7e] font-normal ml-1">~{[20, 17, 13, 10][li]} min</span></span>
                      <span className="font-mono-num font-bold" style={{ color }}>
                        {isCs ? 'Chemie' : 'Chem'} {chem.score > 0 ? `+${chem.score}` : chem.score} · {chem.label}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                      {linePlayers.map((pl, si) =>
                        renderSlotCard(
                          pl,
                          Boolean(swap5 && swap5.group === 'forwards' && swap5.li === li && swap5.si === si),
                          () => handle5v5Click('forwards', li, si),
                        ),
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-3">
              <div className="space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#7d8797]">{isCs ? 'Obranné páry' : 'Defense Pairs'}</div>
                {lineup.defense.map((ids, li) => {
                  const pairPlayers = ids.map(getP);
                  const chem = calcDefenseChem(pairPlayers);
                  const color = chem.score >= 3 ? '#34d399' : chem.score >= 1 ? '#38bdf8' : chem.score === 0 ? '#9aa2b1' : '#f87171';
                  return (
                    <div key={li} className="p-2.5 rounded bg-[#13161d] border border-white/10" style={{ boxShadow: `inset 2px 0 0 ${color}` }}>
                      <div className="flex justify-between text-[10px] mb-1.5">
                        <span className="font-bold text-[#d6dce6]">{li + 1}. {isCs ? 'PÁR' : 'PAIR'}</span>
                        <span className="font-mono-num font-bold" style={{ color }}>
                          {isCs ? 'Chemie' : 'Chem'} {chem.score > 0 ? `+${chem.score}` : chem.score} · {chem.label}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {pairPlayers.map((pl, si) =>
                          renderSlotCard(
                            pl,
                            Boolean(swap5 && swap5.group === 'defense' && swap5.li === li && swap5.si === si),
                            () => handle5v5Click('defense', li, si),
                          ),
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#7d8797]">{isCs ? 'Brankáři' : 'Goalies'}</div>
                <div className="p-2.5 rounded bg-[#13161d] border border-white/10 space-y-2">
                  {lineup.goalies.map((gid, i) =>
                    renderSlotCard(
                      getP(gid),
                      false,
                      () => undefined,
                      i === 0 ? 'G1' : 'G2',
                    ),
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {/* DISTINCT BOARD 2: POWER PLAY (1-3-1 UMBRELLA) */}
        {tacticsTab === 'pp' ? (
          <div data-testid="tactics-board-pp" className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {(['pp1', 'pp2'] as const).map((unit, uIdx) => {
              const ids = lineup[unit];
              const ppPlayers = ids.map(getP);
              const lw = ppPlayers[1];
              const rw = ppPlayers[3];
              const oneTimerL = lw.handedness === 'R';
              const oneTimerR = rw.handedness === 'L';
              return (
                <div key={unit} className="p-3.5 rounded bg-[#11151d] border border-sky-500/25 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="font-fm-display text-xl font-bold text-white">
                      {unit.toUpperCase()} · {isCs ? 'Formace Deštník 1-3-1' : '1-3-1 Umbrella'}
                    </span>
                    <span className="font-mono-num text-[11px] text-emerald-400 font-semibold">
                      {uIdx === 0 ? '28.4 % PP' : '19.2 % PP'}
                    </span>
                  </div>
                  {/* Point QB */}
                  <div className="max-w-[240px] mx-auto">
                    {renderSlotCard(ppPlayers[0], Boolean(swapUnit && swapUnit.unit === unit && swapUnit.idx === 0), () => handleUnitClick(unit, 0), 'QB', 'MODRÁ')}
                  </div>
                  {/* Left Circle - Slot Bumper - Right Circle */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {renderSlotCard(lw, Boolean(swapUnit && swapUnit.unit === unit && swapUnit.idx === 1), () => handleUnitClick(unit, 1), oneTimerL ? '1T' : undefined, 'L-KRUH')}
                    {renderSlotCard(ppPlayers[2], Boolean(swapUnit && swapUnit.unit === unit && swapUnit.idx === 2), () => handleUnitClick(unit, 2), undefined, 'SLOT')}
                    {renderSlotCard(rw, Boolean(swapUnit && swapUnit.unit === unit && swapUnit.idx === 3), () => handleUnitClick(unit, 3), oneTimerR ? '1T' : undefined, 'P-KRUH')}
                  </div>
                  {/* Net-front */}
                  <div className="max-w-[240px] mx-auto">
                    {renderSlotCard(ppPlayers[4], Boolean(swapUnit && swapUnit.unit === unit && swapUnit.idx === 4), () => handleUnitClick(unit, 4), 'CLONA', 'BRANKA')}
                  </div>
                  <div className="text-[10.5px] text-[#7d8797] border-t border-white/10 pt-2">
                    {isCs
                      ? 'Štítek 1T značí optimální opačné držení hole pro střelu z první (one-timer). Kliknutím prohodíš pozice.'
                      : '1T indicates opposite handedness for one-timer setup.'}
                  </div>
                </div>
              );
            })}
          </div>
        ) : null}

        {/* DISTINCT BOARD 3: PENALTY KILL (4-MAN BOX/DIAMOND) */}
        {tacticsTab === 'pk' ? (
          <div data-testid="tactics-board-pk" className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {(['pk1', 'pk2'] as const).map((unit, uIdx) => {
              const pkPlayers = lineup[unit].map(getP);
              const avgDef = Math.round(
                pkPlayers.reduce((s, p) => s + (p.position === 'G' ? 80 : p.attributes.pkAwareness), 0) / pkPlayers.length,
              );
              return (
                <div key={unit} className="p-3.5 rounded bg-[#11151d] border border-amber-500/25 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="font-fm-display text-xl font-bold text-white">
                      {unit.toUpperCase()} · {isCs ? 'Obranný čtverec (4 na 5)' : 'PK Box (4v5)'}
                    </span>
                    <span className="font-mono-num text-[11px] text-amber-300 font-semibold">
                      PK IQ {avgDef} · {uIdx === 0 ? '85.1 %' : '81.4 %'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    {pkPlayers.map((pl, idx) =>
                      renderSlotCard(
                        pl,
                        Boolean(swapUnit && swapUnit.unit === unit && swapUnit.idx === idx),
                        () => handleUnitClick(unit, idx),
                        undefined,
                        idx < 2 ? `ÚTOK ${idx + 1}` : `BEK ${idx - 1}`,
                      ),
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : null}

        {/* DISTINCT BOARD 4: 3v3 OVERTIME, SHOOTOUT & CAPTAINS */}
        {tacticsTab === 'ot' ? (
          <div data-testid="tactics-board-ot" className="space-y-3">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {(['ot1', 'ot2'] as const).map((unit) => (
                <div key={unit} className="p-3 rounded bg-[#11151d] border border-emerald-500/25 space-y-2">
                  <div className="font-fm-display text-lg font-bold text-white">
                    {unit.toUpperCase()} · {isCs ? 'Trojice pro prodloužení 3 na 3' : '3v3 Overtime Trio'}
                  </div>
                  <div className="space-y-2">
                    {lineup[unit].map((id, idx) =>
                      renderSlotCard(
                        getP(id),
                        Boolean(swapUnit && swapUnit.unit === unit && swapUnit.idx === idx),
                        () => handleUnitClick(unit, idx),
                        undefined,
                        idx < 2 ? 'F' : 'D',
                      ),
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              <div className="p-3 rounded bg-[#13161d] border border-white/10 space-y-2">
                <div className="fm-panel-title">{isCs ? 'Pořadí pro samostatné nájezdy (5 střelců)' : 'Shootout Order'}</div>
                {lineup.shootout.map((id, idx) => (
                  <div key={`${id}-${idx}`} className="flex items-center gap-2">
                    <span className="font-mono-num text-xs text-amber-400 w-5">{idx + 1}.</span>
                    <div className="flex-1">
                      {renderSlotCard(
                        getP(id),
                        Boolean(swapUnit && swapUnit.unit === 'shootout' && swapUnit.idx === idx),
                        () => handleUnitClick('shootout', idx),
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-3 rounded bg-[#13161d] border border-white/10 space-y-2.5">
                <div className="fm-panel-title">{isCs ? 'Kapitán týmu (C)' : 'Captain (C)'}</div>
                <select
                  value={lineup.captain}
                  onChange={(e) => setCaptain(e.target.value)}
                  className="w-full h-9 px-2.5 rounded bg-[#0e1116] border border-white/10 text-white text-xs"
                >
                  {players.filter((p) => p.playingTeamId === 'oilmen' && p.position !== 'G').map((p) => (
                    <option key={p.id} value={p.id}>
                      #{p.jerseyNumber} {p.firstName} {p.lastName} ({p.position})
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-[#7d8797] leading-relaxed">
                  {isCs
                    ? 'Kapitán s vysokým atributem pracovitosti a vedení stabilizuje morálku kabiny v play-off sériích a po prodloužení.'
                    : 'A captain with high leadership stabilizes team morale during tough stretches.'}
                </p>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {/* Right Tactical System Sidebar */}
      <aside className="fm-panel p-3.5 space-y-3">
        <div className="fm-panel-title">{isCs ? 'Taktický systém týmu' : 'Team Tactical System'}</div>
        <div>
          <label className="block text-[10.5px] text-[#7d8797] mb-1">{isCs ? 'Napadání (Forechecking)' : 'Forecheck'}</label>
          <select value={forecheck} onChange={(e) => setForecheck(e.target.value)} className="w-full h-8 px-2 rounded bg-[#0e1116] border border-white/10 text-white text-xs">
            <option>2-1-2 Aktivní tlak</option>
            <option>1-2-2 Vyvážený blok</option>
            <option>1-3-1 Pasivní past</option>
          </select>
        </div>
        <div>
          <label className="block text-[10.5px] text-[#7d8797] mb-1">{isCs ? 'Střední pásmo' : 'Neutral Zone'}</label>
          <select value={neutralZone} onChange={(e) => setNeutralZone(e.target.value)} className="w-full h-8 px-2 rounded bg-[#0e1116] border border-white/10 text-white text-xs">
            <option>1-3-1 Zahuštěná modrá</option>
            <option>Rychlý přechod křídly</option>
            <option>Kontrola puku středem</option>
          </select>
        </div>
        <div>
          <label className="block text-[10.5px] text-[#7d8797] mb-1">{isCs ? 'Obranné pásmo' : 'Defensive Zone'}</label>
          <select value={defenseZone} onChange={(e) => setDefenseZone(e.target.value)} className="w-full h-8 px-2 rounded bg-[#0e1116] border border-white/10 text-white text-xs">
            <option>Zónová obrana + čistý slot</option>
            <option>Osobní pokrytí 1 na 1</option>
            <option>Agresivní zdvojování v rozích</option>
          </select>
        </div>

        <div className="pt-3 border-t border-white/10 space-y-2.5 text-[11px]">
          <div>
            <div className="flex justify-between mb-1"><span className="text-[#9aa2b1]">{isCs ? 'Souhra 5 na 5' : '5v5 Fit'}</span><span className="font-mono-num text-emerald-400 font-bold">86 / 100</span></div>
            <div className="bar-track"><div className="bar-fill bg-emerald-400" style={{ width: '86%' }} /></div>
          </div>
          <div>
            <div className="flex justify-between mb-1"><span className="text-[#9aa2b1]">{isCs ? 'Přesilovkové vzorce' : 'PP Fit'}</span><span className="font-mono-num text-sky-400 font-bold">91 / 100</span></div>
            <div className="bar-track"><div className="bar-fill bg-sky-400" style={{ width: '91%' }} /></div>
          </div>
          <div>
            <div className="flex justify-between mb-1"><span className="text-[#9aa2b1]">{isCs ? 'Disciplína v oslabení' : 'PK Fit'}</span><span className="font-mono-num text-amber-400 font-bold">79 / 100</span></div>
            <div className="bar-track"><div className="bar-fill bg-amber-400" style={{ width: '79%' }} /></div>
          </div>
        </div>
      </aside>
    </div>
  );
}
