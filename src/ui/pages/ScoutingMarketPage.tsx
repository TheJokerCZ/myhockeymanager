import { useState } from 'react';
import { ArrowLeftRight, Check, Eye } from 'lucide-react';
import { computePlayerOvr } from '../../engine';
import { useGameStore } from '../../store/useGameStore';
import { usePreferencesStore } from '../../store/usePreferencesStore';
import { ClubCrest } from '../brand/ClubCrest';
import { FlagBadge } from '../cards/FlagBadge';

export function ScoutingMarketPage() {
  const {
    scoutingTab,
    players,
    clubs,
    revealPlayerScouting,
    signOrDraftPlayer,
    executeTrade,
    selectPlayer,
  } = useGameStore();
  const { language } = usePreferencesStore();
  const isCs = language === 'cs';

  const [marketSub, setMarketSub] = useState<'ufa' | 'draft'>('ufa');
  const [rivalClubId, setRivalClubId] = useState('grizzlies');
  const [offeredIds, setOfferedIds] = useState<string[]>([]);
  const [targetId, setTargetId] = useState<string>('p-mercer-81');

  if (scoutingTab === 'trades') {
    const rivalClubs = clubs.filter((c) => ['grizzlies', 'voyagers'].includes(c.id));
    const userRoster = players.filter((p) => p.playingTeamId === 'oilmen');
    const rivalRoster = players.filter((p) => p.playingTeamId === rivalClubId);
    const targetPlayer = rivalRoster.find((p) => p.id === targetId) ?? rivalRoster[0];
    const offeredVal = userRoster
      .filter((p) => offeredIds.includes(p.id))
      .reduce((sum, p) => sum + computePlayerOvr(p.position, p.role, p.attributes), 0);
    const targetVal = targetPlayer
      ? computePlayerOvr(targetPlayer.position, targetPlayer.role, targetPlayer.attributes)
      : 85;
    const acceptance = Math.min(100, Math.round((offeredVal / Math.max(1, targetVal)) * 92));

    const toggleOffer = (id: string) =>
      setOfferedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

    return (
      <div className="p-3 max-w-[1760px] mx-auto grid grid-cols-1 xl:grid-cols-[1fr_280px_1fr] gap-3 items-start">
        <div className="fm-panel overflow-hidden">
          <div className="fm-panel-header">
            <span className="fm-panel-title">{isCs ? 'Tvá nabídka (Edmonton Oilmen)' : 'Your Offer'}</span>
            <span className="font-mono-num text-[10.5px] text-[#9aa2b1]">{offeredIds.length} vybráno</span>
          </div>
          <div className="max-h-[460px] overflow-y-auto">
            {userRoster.map((pl) => {
              const sel = offeredIds.includes(pl.id);
              const ovr = computePlayerOvr(pl.position, pl.role, pl.attributes);
              return (
                <button
                  key={pl.id}
                  type="button"
                  onClick={() => toggleOffer(pl.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 border-b border-white/5 text-xs cursor-pointer ${
                    sel ? 'bg-sky-500/20 shadow-[inset_2px_0_0_#38bdf8]' : 'hover:bg-white/5'
                  }`}
                >
                  <span className="flex items-center gap-2 text-white">
                    <FlagBadge nation={pl.nationality} />
                    <span>{pl.firstName} {pl.lastName}</span>
                    <span className="font-mono-num text-[10px] text-[#7d8797]">{pl.position} · {pl.role}</span>
                  </span>
                  <span className="font-mono-num font-bold text-white">{ovr}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="fm-panel p-4 space-y-4 text-center">
          <ArrowLeftRight className="w-6 h-6 mx-auto text-sky-400" />
          <div>
            <div className="text-[10.5px] text-[#7d8797] uppercase">{isCs ? 'Ochota AI GM přijmout' : 'AI GM Interest'}</div>
            <div className={`font-fm-display text-4xl font-bold my-1 ${acceptance >= 90 ? 'text-emerald-400' : 'text-amber-400'}`}>
              {acceptance} %
            </div>
            <div className="bar-track"><div className="bar-fill" style={{ width: `${acceptance}%`, backgroundColor: acceptance >= 90 ? '#34d399' : '#eab308' }} /></div>
          </div>
          <div className="text-[11px] text-[#9aa2b1]">
            {targetPlayer ? (
              <span>{isCs ? 'Cíl:' : 'Target:'} <strong className="text-white">{targetPlayer.firstName} {targetPlayer.lastName}</strong></span>
            ) : null}
          </div>
          <button
            type="button"
            disabled={!targetPlayer || offeredIds.length === 0}
            className="btn-cta-platinum w-full disabled:opacity-40"
            onClick={() => {
              if (!targetPlayer) return;
              executeTrade(offeredIds, targetPlayer.id);
              setOfferedIds([]);
            }}
          >
            <Check className="w-3.5 h-3.5" />
            <span>{isCs ? 'Potvrdit výměnu' : 'Submit Trade'}</span>
          </button>
        </div>

        <div className="fm-panel overflow-hidden">
          <div className="fm-panel-header">
            <span className="fm-panel-title">{isCs ? 'Protistrana' : 'Rival Club'}</span>
            <select
              value={rivalClubId}
              onChange={(e) => {
                setRivalClubId(e.target.value);
                const first = players.find((p) => p.playingTeamId === e.target.value);
                if (first) setTargetId(first.id);
              }}
              className="h-7 px-2 rounded bg-[#0e1116] border border-white/10 text-white text-xs"
            >
              {rivalClubs.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            {rivalRoster.map((pl) => {
              const sel = targetPlayer?.id === pl.id;
              const ovr = computePlayerOvr(pl.position, pl.role, pl.attributes);
              return (
                <button
                  key={pl.id}
                  type="button"
                  onClick={() => setTargetId(pl.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 border-b border-white/5 text-xs cursor-pointer ${
                    sel ? 'bg-amber-500/20 shadow-[inset_2px_0_0_#eab308]' : 'hover:bg-white/5'
                  }`}
                >
                  <span className="flex items-center gap-2 text-white">
                    <ClubCrest clubId={rivalClubId} size={18} />
                    <span>{pl.firstName} {pl.lastName}</span>
                    <span className="font-mono-num text-[10px] text-[#7d8797]">{pl.position} · ${(pl.contract.salaryUsd / 1_000_000).toFixed(1)}M</span>
                  </span>
                  <span className="font-mono-num font-bold text-amber-300">{ovr}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  if (scoutingTab === 'draft') {
    const ufas = players.filter((p) => p.playingTeamId === 'free_agency');
    const draftees = players.filter((p) => p.leagueTier === 'JUNIOR');
    const list = marketSub === 'ufa' ? ufas : draftees;

    return (
      <div className="p-3 max-w-[1760px] mx-auto space-y-3">
        <div className="seg-group">
          <button
            type="button"
            data-testid="market-sub-ufa"
            onClick={() => setMarketSub('ufa')}
            className={`seg-btn ${marketSub === 'ufa' ? 'is-active' : ''}`}
          >
            {isCs ? `Volní hráči UFA (${ufas.length})` : `Free Agents (${ufas.length})`}
          </button>
          <button
            type="button"
            data-testid="market-sub-draft"
            onClick={() => setMarketSub('draft')}
            className={`seg-btn ${marketSub === 'draft' ? 'is-active' : ''}`}
          >
            {isCs ? `Vstupní Draft / U20 (${draftees.length})` : `Entry Draft (${draftees.length})`}
          </button>
        </div>

        <div className="fm-panel overflow-x-auto">
          <table className="fm-table">
            <thead>
              <tr>
                <th>{isCs ? 'Hráč' : 'Player'}</th>
                <th>{isCs ? 'Poz.' : 'Pos'}</th>
                <th>{isCs ? 'Role' : 'Role'}</th>
                <th className="num">{isCs ? 'Věk' : 'Age'}</th>
                <th className="num">OVR</th>
                <th className="num">{isCs ? 'Potenciál' : 'Potential'}</th>
                <th className="num">{isCs ? 'Akce' : 'Action'}</th>
              </tr>
            </thead>
            <tbody>
              {list.map((pl) => {
                const ovr = computePlayerOvr(pl.position, pl.role, pl.attributes);
                return (
                  <tr key={pl.id}>
                    <td>
                      <button type="button" className="inline-flex items-center gap-2 font-semibold text-white hover:underline cursor-pointer" onClick={() => selectPlayer(pl.id, true)}>
                        <FlagBadge nation={pl.nationality} />
                        {pl.firstName} {pl.lastName}
                      </button>
                    </td>
                    <td className="font-mono-num">{pl.position}</td>
                    <td className="font-mono-num text-[#9aa2b1]">{pl.role}</td>
                    <td className="num">{pl.age}</td>
                    <td className="num font-bold text-white">
                      {!pl.scouting.isFullyScouted && pl.scouting.ovrRange
                        ? `${pl.scouting.ovrRange[0]}–${pl.scouting.ovrRange[1]}`
                        : ovr}
                    </td>
                    <td className="num text-sky-300">
                      {pl.scouting.potentialCeilingRange[0]}–{pl.scouting.potentialCeilingRange[1]}
                    </td>
                    <td className="num">
                      <button
                        type="button"
                        className="btn-flat h-6 text-[10.5px]"
                        onClick={() => signOrDraftPlayer(pl.id)}
                      >
                        {marketSub === 'ufa' ? (isCs ? 'Podepsat' : 'Sign') : (isCs ? 'Draftovat' : 'Draft')}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // Default: Scouting Hub
  const prospects = players.filter((p) => p.age <= 21);
  return (
    <div className="p-3 max-w-[1760px] mx-auto space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        {[
          [isCs ? 'Kanada Juniorka' : 'Canada Junior', 'Grant Holloway', '92 %'],
          [isCs ? 'Skandinávie U18' : 'Scandinavia U18', 'Anders Lind', '78 %'],
          [isCs ? 'Střední Evropa' : 'Central Europe', 'Jakub Doseděl', '84 %'],
          [isCs ? 'Analytické oddělení' : 'Analytics', 'Sora Takahashi', '100 %'],
        ].map(([reg, name, pct]) => (
          <div key={reg} className="fm-panel p-3">
            <div className="text-[10px] uppercase tracking-wider text-[#7d8797] font-bold">{reg}</div>
            <div className="text-sm font-semibold text-white mt-1">{name}</div>
            <div className="font-mono-num text-[11px] text-emerald-400 mt-0.5">{isCs ? 'Pokrytí:' : 'Knowledge:'} {pct}</div>
          </div>
        ))}
      </div>

      <div className="fm-panel overflow-x-auto">
        <div className="fm-panel-header">
          <span className="fm-panel-title">{isCs ? 'Sledovaní mladí hráči a prospekti' : 'Scouted Prospects'}</span>
          <span className="text-[11px] text-[#7d8797]">{prospects.length} {isCs ? 'karet' : 'cards'}</span>
        </div>
        <table className="fm-table">
          <thead>
            <tr>
              <th>{isCs ? 'Hráč' : 'Player'}</th>
              <th>{isCs ? 'Poz.' : 'Pos'}</th>
              <th className="num">{isCs ? 'Věk' : 'Age'}</th>
              <th className="num">OVR</th>
              <th className="num">{isCs ? 'Strop' : 'Ceiling'}</th>
              <th className="num">{isCs ? 'Stav skautingu' : 'Status'}</th>
              <th className="num">{isCs ? 'Akce' : 'Action'}</th>
            </tr>
          </thead>
          <tbody>
            {prospects.map((pl) => {
              const ovr = computePlayerOvr(pl.position, pl.role, pl.attributes);
              return (
                <tr key={pl.id}>
                  <td>
                    <button type="button" className="inline-flex items-center gap-2 font-semibold text-white hover:underline cursor-pointer" onClick={() => selectPlayer(pl.id, true)}>
                      <FlagBadge nation={pl.nationality} />
                      {pl.firstName} {pl.lastName}
                    </button>
                  </td>
                  <td className="font-mono-num">{pl.position} · {pl.role}</td>
                  <td className="num">{pl.age}</td>
                  <td className="num font-bold text-white">
                    {!pl.scouting.isFullyScouted && pl.scouting.ovrRange
                      ? `${pl.scouting.ovrRange[0]}–${pl.scouting.ovrRange[1]}`
                      : ovr}
                  </td>
                  <td className="num text-sky-300">{pl.scouting.potentialCeilingRange[0]}–{pl.scouting.potentialCeilingRange[1]}</td>
                  <td className="num">
                    <span className={pl.scouting.isFullyScouted ? 'text-emerald-400' : 'text-amber-300'}>
                      {pl.scouting.isFullyScouted ? '100 %' : isCs ? 'Interval' : 'Partial'}
                    </span>
                  </td>
                  <td className="num">
                    {!pl.scouting.isFullyScouted ? (
                      <button type="button" className="btn-flat h-6 text-[10.5px]" onClick={() => revealPlayerScouting(pl.id)}>
                        <Eye className="w-3 h-3" /> {isCs ? 'Dokončit' : 'Scout 100%'}
                      </button>
                    ) : (
                      <button type="button" className="btn-flat h-6 text-[10.5px]" onClick={() => selectPlayer(pl.id, true)}>
                        {isCs ? 'Profil' : 'Profile'}
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
