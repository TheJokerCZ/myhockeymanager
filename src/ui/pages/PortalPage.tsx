import { useState } from 'react';
import { Check, ChevronsRight, MailOpen } from 'lucide-react';
import { ClubCrest } from '../brand/ClubCrest';
import { CardJerseyArt } from '../cards/CardJerseyArt';
import { computePlayerOvr } from '../../engine';
import {
  INITIAL_STANDINGS,
  PLAYOFF_BRACKET_SERIES,
} from '../../data/fm27WorldData';
import { useGameStore } from '../../store/useGameStore';
import { usePreferencesStore } from '../../store/usePreferencesStore';

export function PortalPage() {
  const {
    portalTab,
    setPortalTab,
    clubs,
    activeClubId,
    inbox,
    fixtures,
    players,
    weeklyPlan,
    setWeeklyPlan,
    markMessageRead,
    selectPlayer,
    navigate,
  } = useGameStore();
  const { language } = usePreferencesStore();
  const isCs = language === 'cs';

  const [selectedFixtureId, setSelectedFixtureId] = useState(7);
  const [selectedMsgId, setSelectedMsgId] = useState(inbox[0]?.id ?? '');
  const [inboxFilter, setInboxFilter] = useState<'all' | 'scouting' | 'squad' | 'league'>('all');
  const [leagueView, setLeagueView] = useState<'standings' | 'playoffs'>('standings');

  const activeClub = clubs.find((c) => c.id === activeClubId) ?? clubs[0];
  const oppClub = clubs.find((c) => c.id === activeClub.nextOpponentId) ?? clubs[3];
  const featured = players.filter((p) => ['p-mcdairmid-97', 'p-vrana-j1'].includes(p.id));

  if (portalTab === 'inbox') {
    const filteredMsgs = inbox.filter((m) => inboxFilter === 'all' || m.category === inboxFilter);
    const activeMsg = filteredMsgs.find((m) => m.id === selectedMsgId) ?? filteredMsgs[0] ?? null;
    const msgPlayer = activeMsg?.playerId ? players.find((p) => p.id === activeMsg.playerId) : null;

    return (
      <div className="p-3 max-w-[1760px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
        <div className="fm-panel lg:col-span-4 overflow-hidden">
          <div className="fm-panel-header flex-wrap">
            <span className="fm-panel-title">{isCs ? 'Doručená pošta' : 'Inbox'}</span>
            <div className="seg-group">
              {(
                [
                  ['all', isCs ? 'Vše' : 'All'],
                  ['squad', isCs ? 'Kádr' : 'Squad'],
                  ['scouting', isCs ? 'Skaut' : 'Scout'],
                  ['league', isCs ? 'Liga' : 'League'],
                ] as const
              ).map(([id, lbl]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setInboxFilter(id)}
                  className={`seg-btn ${inboxFilter === id ? 'is-active' : ''}`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>
          <div>
            {filteredMsgs.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setSelectedMsgId(m.id);
                  markMessageRead(m.id);
                }}
                className={`w-full text-left px-3 py-3 border-b border-white/5 cursor-pointer transition-colors ${
                  activeMsg?.id === m.id ? 'bg-white/8' : 'hover:bg-white/4'
                } ${m.unread ? 'shadow-[inset_2px_0_0_#eab308]' : ''}`}
              >
                <div className="flex justify-between gap-2 text-[11.5px]">
                  <span className={`truncate ${m.unread ? 'font-bold text-white' : 'text-[#cbd5e1]'}`}>
                    {m.title}
                  </span>
                  <span className="text-[10px] text-[#666f7e] whitespace-nowrap shrink-0">{m.dateLabel}</span>
                </div>
                <div className="text-[11px] text-[#7d8797] mt-0.5 truncate">{m.preview}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="fm-panel lg:col-span-8 p-5 min-h-[380px] flex flex-col justify-between">
          {activeMsg ? (
            <>
              <div>
                <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-3">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-[#7d8797]">{activeMsg.sender}</div>
                    <h2 className="font-fm-display text-2xl font-bold text-white mt-0.5">{activeMsg.title}</h2>
                  </div>
                  <span className="font-mono-num text-[11px] text-[#7d8797] whitespace-nowrap">{activeMsg.dateLabel}</span>
                </div>

                <p className="text-[13px] text-[#d6dce6] leading-relaxed mt-4 max-w-3xl">{activeMsg.body}</p>

                {msgPlayer ? (
                  <div className="mt-5 p-3 rounded bg-[#101319] border border-white/10 inline-flex items-center gap-4">
                    <div className="w-12 h-14 rounded overflow-hidden bg-[#0c0e12] border border-white/10 shrink-0 flex items-center justify-center">
                      {msgPlayer.cardImageUrl ? (
                        <img src={msgPlayer.cardImageUrl} alt="" className="w-full h-full object-contain" />
                      ) : (
                        <CardJerseyArt lastName={msgPlayer.lastName} jerseyNumber={msgPlayer.jerseyNumber} primaryColor={activeClub.primaryColor} secondaryColor={activeClub.secondaryColor} compact />
                      )}
                    </div>
                    <div>
                      <div className="font-semibold text-white">
                        #{msgPlayer.jerseyNumber} {msgPlayer.firstName} {msgPlayer.lastName}
                      </div>
                      <div className="font-mono-num text-[11px] text-[#9aa2b1]">
                        {msgPlayer.position} · {msgPlayer.role} · OVR {computePlayerOvr(msgPlayer.position, msgPlayer.role, msgPlayer.attributes)}
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>

              <div className="flex items-center gap-2 pt-4 mt-6 border-t border-white/10">
                {activeMsg.actionLabel ? (
                  <button
                    type="button"
                    className="btn-cta-platinum"
                    onClick={() => {
                      if (activeMsg.actionType === 'profile' && msgPlayer) {
                        selectPlayer(msgPlayer.id, true);
                      } else if (activeMsg.actionType === 'tactics') {
                        navigate('tactics', { tacticsTab: 'pp' });
                      } else if (activeMsg.actionType === 'scouting') {
                        navigate('scouting', { scoutingTab: 'scouting' });
                      } else if (activeMsg.actionType === 'album') {
                        navigate('album', { albumTab: 'album' });
                      }
                    }}
                  >
                    <span>{activeMsg.actionLabel}</span>
                    <ChevronsRight className="w-3.5 h-3.5" />
                  </button>
                ) : null}
                <button
                  type="button"
                  className="btn-flat"
                  onClick={() => markMessageRead(activeMsg.id)}
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{isCs ? 'Označit přečtené' : 'Mark Read'}</span>
                </button>
              </div>
            </>
          ) : (
            <div className="m-auto text-center text-[#7d8797]">
              <MailOpen className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <div>{isCs ? 'Žádné zprávy v této složce.' : 'No messages.'}</div>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (portalTab === 'calendar') {
    const selFix = fixtures.find((f) => f.id === selectedFixtureId) ?? fixtures[6];
    let lastMonth = '';
    return (
      <div className="p-3 max-w-[1760px] mx-auto grid grid-cols-1 xl:grid-cols-[minmax(0,1.4fr)_440px] gap-3 items-start">
        <div className="fm-panel overflow-x-auto">
          <div className="fm-panel-header">
            <div className="flex items-center gap-2">
              <ClubCrest clubId={activeClub.id} size={22} />
              <span className="font-fm-display text-[17px] font-bold text-white">
                {isCs ? 'Rozpis zápasů · Sezóna 2028/29' : 'Fixture Schedule · 2028/29'}
              </span>
            </div>
            <button type="button" className="btn-flat" onClick={() => navigate('match', { matchTab: 'live' })}>
              {isCs ? 'Jít na příští zápas' : 'Go to Next Match'}
            </button>
          </div>
          <table className="fm-table">
            <thead>
              <tr>
                <th>{isCs ? 'Datum' : 'Date'}</th>
                <th>{isCs ? 'Sout.' : 'Comp'}</th>
                <th>{isCs ? 'Soupeř' : 'Opponent'}</th>
                <th className="num">{isCs ? 'D/V' : 'H/A'}</th>
                <th>{isCs ? 'Výsledek' : 'Result'}</th>
                <th>{isCs ? 'Střelci / Pozn.' : 'Scorers'}</th>
              </tr>
            </thead>
            <tbody>
              {fixtures.map((f) => {
                const showMonth = f.month !== lastMonth;
                lastMonth = f.month;
                const badgeCls =
                  f.badge === 'V'
                    ? 'res-v'
                    : f.badge === 'VP'
                      ? 'res-vp'
                      : f.badge === 'PP'
                        ? 'res-pp'
                        : f.badge === 'P'
                          ? 'res-p'
                          : '';
                return (
                  <tr
                    key={f.id}
                    className={`${f.id === selectedFixtureId ? 'is-selected' : ''} cursor-pointer`}
                    onClick={() => setSelectedFixtureId(f.id)}
                  >
                    <td className={`font-mono-num ${f.isNext ? 'text-white font-semibold' : 'text-[#9aa2b1]'}`}>
                      {showMonth ? <span className="text-[9.5px] text-[#666f7e] mr-2">{f.month.slice(0, 3)}</span> : null}
                      {f.date}
                    </td>
                    <td className="font-mono-num text-[10px] text-[#666f7e]">{f.comp}</td>
                    <td>
                      <span className="inline-flex items-center gap-2">
                        <ClubCrest clubId={f.oppId} size={18} />
                        <span className={f.isNext ? 'text-white font-semibold' : 'text-[#e5e9f0]'}>{f.oppName}</span>
                      </span>
                    </td>
                    <td className="num text-[#7d8797]">{f.venue}</td>
                    <td>
                      <span className="inline-flex items-center gap-1.5">
                        {badgeCls ? <span className={`res-badge ${badgeCls}`}>{f.badge}</span> : null}
                        <span className={`font-mono-num font-semibold ${f.isNext ? 'text-sky-400' : 'text-[#e5e9f0]'}`}>
                          {f.score}
                        </span>
                      </span>
                    </td>
                    <td className="text-[11px] text-[#7d8797] max-w-[260px] truncate">{f.scorers}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="fm-panel overflow-hidden">
          <div className="px-3 py-2 border-b border-white/10 flex justify-between text-[10.5px] text-[#9aa2b1]">
            <span className="font-semibold text-[#d6dce6]">{isCs ? 'Detail vybraného utkání' : 'Match Preview'}</span>
            <span>{selFix.date}</span>
          </div>
          <div
            className="p-5 text-center"
            style={{ background: 'radial-gradient(80% 100% at 50% 0%, rgba(var(--club-wash-rgb),0.18) 0%, #161920 65%)' }}
          >
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
              <div>
                <ClubCrest clubId={activeClub.id} size={52} className="mx-auto" />
                <div className="font-fm-display text-lg font-bold text-white mt-1.5">{activeClub.shortName}</div>
              </div>
              <div>
                <div className="font-fm-display text-4xl font-bold text-white leading-none">{selFix.score}</div>
                <div className="text-[10px] text-[#7d8797] mt-1">{activeClub.arena}</div>
              </div>
              <div>
                <ClubCrest clubId={selFix.oppId} size={52} className="mx-auto" />
                <div className="font-fm-display text-lg font-bold text-white mt-1.5">
                  {selFix.oppName.split(' ').pop()}
                </div>
              </div>
            </div>

            <div className="mt-5 space-y-2 text-[11px]">
              {[
                ['16', isCs ? 'Nejlepší střelec' : 'Top Goalscorer', '14'],
                ['23', isCs ? 'Asistence' : 'Assists', '17'],
                ['.939', isCs ? 'Brankář SV%' : 'Goalie SV%', '.914'],
                ['27.4 %', isCs ? 'Přesilovky PP%' : 'Power Play %', '21.8 %'],
              ].map(([l, mid, r]) => (
                <div key={mid} className="grid grid-cols-[60px_1fr_60px] items-center pb-1.5 border-b border-white/5">
                  <span className="font-mono-num text-left font-semibold text-white">{l}</span>
                  <span className="text-[10px] text-[#7d8797]">{mid}</span>
                  <span className="font-mono-num text-right font-semibold text-[#d6dce6]">{r}</span>
                </div>
              ))}
            </div>

            <button
              type="button"
              className="btn-cta-platinum is-matchday w-full mt-4"
              onClick={() => navigate('match', { matchTab: 'live' })}
            >
              <span>{isCs ? 'Vstoupit do zápasu' : 'Enter Match'}</span>
              <ChevronsRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (portalTab === 'league') {
    return (
      <div className="p-3 max-w-[1760px] mx-auto space-y-3">
        <div className="flex items-center justify-between">
          <div className="seg-group">
            <button
              type="button"
              data-testid="league-view-standings"
              onClick={() => setLeagueView('standings')}
              className={`seg-btn ${leagueView === 'standings' ? 'is-active' : ''}`}
            >
              {isCs ? 'Tabulka & Ideální šestka' : 'Standings & Team of Week'}
            </button>
            <button
              type="button"
              data-testid="league-view-playoffs"
              onClick={() => setLeagueView('playoffs')}
              className={`seg-btn ${leagueView === 'playoffs' ? 'is-active' : ''}`}
            >
              {isCs ? 'Pavouk Play-off (Best-of-7)' : 'Playoff Bracket'}
            </button>
          </div>
        </div>

        {leagueView === 'playoffs' ? (
          <div className="fm-panel p-4">
            <div className="fm-panel-title mb-3">{isCs ? 'Pavouk vyřazovacích sérií' : 'Playoff Series Bracket'}</div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(['Čtvrtfinále', 'Semifinále', 'Finále Poháru'] as const).map((round) => (
                <div key={round} className="space-y-2.5">
                  <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#9aa2b1] border-b border-white/10 pb-1">
                    {round}
                  </div>
                  {PLAYOFF_BRACKET_SERIES.filter((s) => s.round === round).map((s) => (
                    <div key={`${s.home}-${s.away}`} className="p-3 rounded bg-[#101319] border border-white/10 space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="inline-flex items-center gap-2 font-semibold text-white">
                          <ClubCrest clubId={s.homeId} size={18} />
                          {s.home}
                        </span>
                        <span className="font-mono-num text-emerald-400 font-bold">{s.score}</span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-[#9aa2b1]">
                        <span className="inline-flex items-center gap-2">
                          <ClubCrest clubId={s.awayId} size={18} />
                          {s.away}
                        </span>
                        <span className="font-mono-num text-[10px] text-[#666f7e]">Bo7</span>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1.05fr)_310px] gap-3 items-start">
            <div className="fm-panel overflow-x-auto">
              <div className="fm-panel-header">
                <span className="fm-panel-title">{isCs ? 'Hlavní liga · Konference' : 'Conference Standings'}</span>
                <span className="text-[10px] text-[#7d8797]">Top 4 Play-off</span>
              </div>
              <table className="fm-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>{isCs ? 'Klub' : 'Club'}</th>
                    <th className="num">Z</th>
                    <th className="num">V</th>
                    <th className="num">VP/PP</th>
                    <th className="num">P</th>
                    <th className="num">{isCs ? 'Skóre' : 'GF:GA'}</th>
                    <th className="num">B</th>
                  </tr>
                </thead>
                <tbody>
                  {INITIAL_STANDINGS.map((t) => (
                    <tr key={t.id} className={t.id === 'oilmen' ? 'is-user-team' : ''}>
                      <td className={`font-mono-num font-semibold ${t.pos <= 4 ? 'text-emerald-400' : 'text-[#7d8797]'}`}>
                        {t.pos}
                      </td>
                      <td>
                        <span className="inline-flex items-center gap-2">
                          <ClubCrest clubId={t.id} size={18} />
                          <span className={t.id === 'oilmen' ? 'font-bold text-white' : 'text-[#d6dce6]'}>{t.name}</span>
                        </span>
                      </td>
                      <td className="num">{t.gp}</td>
                      <td className="num">{t.w}</td>
                      <td className="num">{t.ot}</td>
                      <td className="num">{t.l}</td>
                      <td className="num text-[#9aa2b1]">{t.gf}:{t.ga}</td>
                      <td className="num font-bold text-white">{t.pts}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="fm-panel p-3">
              <div className="fm-panel-title mb-2.5">{isCs ? 'Lídři ligy' : 'League Leaders'}</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {[
                  ['BODY', '130', 'C. McDairmid', [['47', 'L. Vrána'], ['36', 'O. Nyman'], ['31', 'K. Dvořák']]],
                  ['GÓLY', '46', 'C. McDairmid', [['26', 'L. Vrána'], ['17', 'K. Dvořák'], ['16', 'K. Mercer']]],
                  ['SV %', '93.9', 'T. Kovář', [['91.4', 'C. Parker'], ['91.1', 'E. Lind'], ['90.8', 'N. Halvorsen']]],
                ].map(([title, big, leader, rest]) => (
                  <div key={title as string} className="p-2.5 rounded bg-[#101319] border border-white/10">
                    <div className="text-[9.5px] text-[#7d8797] font-bold">{title as string}</div>
                    <div className="font-fm-display text-3xl font-bold text-white my-1">{big as string}</div>
                    <div className="text-[11.5px] font-semibold text-white pb-1.5 border-b border-white/10 truncate">{leader as string}</div>
                    <div className="mt-1.5 space-y-1 text-[10.5px] text-[#9aa2b1]">
                      {(rest as string[][]).map(([v, n]) => (
                        <div key={n} className="flex justify-between">
                          <span className="truncate">{n}</span>
                          <span className="font-mono-num text-[#d6dce6]">{v}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Clean HTML-over-SVG Team of the Week (zero overlap) */}
            <div className="fm-panel p-3">
              <div className="fm-panel-title mb-2">{isCs ? 'Ideální šestka týdne' : 'Team of the Week'}</div>
              <div className="relative h-[308px] rounded bg-[#0e1218] border border-white/10 overflow-hidden">
                <svg viewBox="0 0 260 308" preserveAspectRatio="none" className="absolute inset-0 w-full h-full">
                  <rect x="8" y="8" width="244" height="292" rx="20" fill="#131922" stroke="rgba(255,255,255,0.12)" />
                  <line x1="8" y1="154" x2="252" y2="154" stroke="rgba(225,29,72,0.35)" strokeWidth="1.5" />
                  <line x1="8" y1="104" x2="252" y2="104" stroke="rgba(56,189,248,0.35)" strokeWidth="1.5" />
                  <line x1="8" y1="204" x2="252" y2="204" stroke="rgba(56,189,248,0.35)" strokeWidth="1.5" />
                  <circle cx="130" cy="154" r="24" fill="none" stroke="rgba(56,189,248,0.22)" strokeWidth="1.2" />
                </svg>
                <div className="relative z-10 h-full flex flex-col justify-between p-4">
                  <div className="grid grid-cols-3 gap-1 text-center items-end">
                    {[
                      ['Dvořák', 18, '#e05a2b', '8.1', 'pt-3'],
                      ['McDairmid', 97, '#e05a2b', '9.4', ''],
                      ['Vrána', 88, '#2563eb', '8.6', 'pt-3'],
                    ].map(([nm, num, col, rat, pad]) => (
                      <div key={nm as string} className={`flex flex-col items-center gap-0.5 ${pad}`}>
                        <div className="w-9 h-9">
                          <CardJerseyArt lastName={nm as string} jerseyNumber={num as number} primaryColor={col as string} secondaryColor="#e2e8f0" compact />
                        </div>
                        <span className="text-[10px] font-semibold text-white truncate max-w-full">{nm as string}</span>
                        <span className="rating-pill rating-elite w-8 h-4 text-[9px]">{rat as string}</span>
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-center px-3">
                    {[
                      ['Lindqvist', 4, '#2563eb', '8.4'],
                      ['Holm', 7, '#14b8a6', '7.7'],
                    ].map(([nm, num, col, rat]) => (
                      <div key={nm as string} className="flex flex-col items-center gap-0.5">
                        <div className="w-9 h-9">
                          <CardJerseyArt lastName={nm as string} jerseyNumber={num as number} primaryColor={col as string} secondaryColor="#e2e8f0" compact />
                        </div>
                        <span className="text-[10px] font-semibold text-white">{nm as string}</span>
                        <span className="rating-pill rating-good w-8 h-4 text-[9px]">{rat as string}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-col items-center gap-0.5 text-center">
                    <div className="w-9 h-9">
                      <CardJerseyArt lastName="Kovář" jerseyNumber={1} primaryColor="#1d4ed8" secondaryColor="#fee2e2" compact />
                    </div>
                    <span className="text-[10px] font-semibold text-white">Kovář (G)</span>
                    <span className="rating-pill rating-elite w-8 h-4 text-[9px]">9.2</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Default: Overview Bento
  return (
    <div className="p-3 max-w-[1760px] mx-auto space-y-3">
      <div className="grid grid-cols-1 xl:grid-cols-[1.35fr_1fr_310px] gap-3">
        {/* Next Match */}
        <div className="fm-panel flex flex-col justify-between overflow-hidden">
          <div className="fm-panel-header">
            <span className="fm-panel-title">{isCs ? 'Příští utkání · Základní část' : 'Next Match'}</span>
            <span className="font-mono-num text-[10.5px] text-[#9aa2b1]">{activeClub.dateLabel}</span>
          </div>
          <div
            className="p-5"
            style={{ background: 'radial-gradient(60% 110% at 50% 0%, rgba(var(--club-wash-rgb),0.15) 0%, transparent 70%)' }}
          >
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 text-center">
              <div>
                <ClubCrest clubId={activeClub.id} size={52} className="mx-auto" />
                <div className="font-fm-display text-[22px] font-bold text-white mt-1.5">{activeClub.name}</div>
                <div className="inline-flex gap-1 mt-1.5">
                  {['V', 'V', 'PP', 'V', 'V'].map((x, idx) => (
                    <span key={idx} className={`res-badge res-${x.toLowerCase()}`}>{x}</span>
                  ))}
                </div>
              </div>
              <div>
                <div className="font-fm-display text-[34px] font-bold text-white leading-none">19:30</div>
                <div className="text-[10px] text-[#7d8797] mt-1">{activeClub.arena}</div>
              </div>
              <div>
                <ClubCrest clubId={oppClub.id} size={52} className="mx-auto" />
                <div className="font-fm-display text-[22px] font-bold text-white mt-1.5">{oppClub.name}</div>
                <div className="inline-flex gap-1 mt-1.5">
                  {['V', 'P', 'V', 'VP', 'P'].map((x, idx) => (
                    <span key={idx} className={`res-badge res-${x.toLowerCase()}`}>{x}</span>
                  ))}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-white/10 text-center text-[11px]">
              <div>
                <div className="text-[#7d8797] text-[9.5px]">{isCs ? 'PŘESILOVKY' : 'PP %'}</div>
                <div className="font-mono-num text-emerald-400 font-semibold">27.4% vs 21.8%</div>
              </div>
              <div>
                <div className="text-[#7d8797] text-[9.5px]">{isCs ? 'OSLABENÍ' : 'PK %'}</div>
                <div className="font-mono-num text-[#e5e9f0] font-semibold">83.1% vs 84.2%</div>
              </div>
              <div>
                <div className="text-[#7d8797] text-[9.5px]">SV %</div>
                <div className="font-mono-num text-[#e5e9f0] font-semibold">.939 vs .914</div>
              </div>
            </div>
          </div>
          <div className="flex gap-2 px-3 py-2.5 border-t border-white/10 bg-[#12151b]">
            <button type="button" className="btn-flat flex-1" onClick={() => navigate('tactics', { tacticsTab: '5v5' })}>
              {isCs ? 'Upravit formace' : 'Edit Lines'}
            </button>
            <button
              type="button"
              className="btn-cta-platinum is-matchday flex-1"
              onClick={() => navigate('match', { matchTab: 'live' })}
            >
              <span>{isCs ? 'Vstoupit na střídačku' : 'Enter Matchday'}</span>
              <ChevronsRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Inbox Mini Feed */}
        <div className="fm-panel overflow-hidden">
          <div className="fm-panel-header">
            <span className="fm-panel-title">{isCs ? 'Doručená pošta' : 'Inbox'}</span>
            <button type="button" className="btn-flat h-[22px] text-[10px]" onClick={() => setPortalTab('inbox')}>
              {isCs ? 'Otevřít vše' : 'Open All'}
            </button>
          </div>
          <div>
            {inbox.slice(0, 3).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  markMessageRead(m.id);
                  setSelectedMsgId(m.id);
                  setPortalTab('inbox');
                }}
                className={`w-full text-left px-3.5 py-3 border-b border-white/5 hover:bg-[#1c212b] cursor-pointer ${
                  m.unread ? 'shadow-[inset_2px_0_0_#eab308]' : ''
                }`}
              >
                <div className="flex justify-between gap-2 text-[11.5px] font-semibold text-white">
                  <span className="truncate">{m.title}</span>
                  <span className="text-[10px] text-[#666f7e] font-normal whitespace-nowrap">{m.dateLabel}</span>
                </div>
                <div className="text-[11px] text-[#9aa2b1] mt-1 leading-snug">{m.preview}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Hot Cards */}
        <div className="fm-panel p-3">
          <div className="fm-panel-title mb-2.5">{isCs ? 'Karty týdne' : 'Hot Cards'}</div>
          <div className="grid grid-cols-2 gap-2.5">
            {featured.map((pl) => {
              const ovr = computePlayerOvr(pl.position, pl.role, pl.attributes);
              return (
                <button
                  key={pl.id}
                  type="button"
                  onClick={() => selectPlayer(pl.id, true)}
                  className={`${ovr >= 86 ? 'mat-elite' : 'mat-prospect'} rounded-[10px] p-2 text-left cursor-pointer flex flex-col gap-1.5 text-[#0f172a]`}
                >
                  <div className="flex justify-between items-baseline">
                    <span className="font-display text-[21px] font-bold leading-none">{ovr}</span>
                    <span className="font-mono-num text-[9px] font-bold text-[#475569]">{pl.position}</span>
                  </div>
                  <div className="h-[74px] flex items-center justify-center">
                    {pl.cardImageUrl ? (
                      <img src={pl.cardImageUrl} alt="" className="max-h-full object-contain" />
                    ) : null}
                  </div>
                  <div>
                    <div className="text-[10.5px] font-bold truncate">{pl.firstName[0]}. {pl.lastName}</div>
                    <div className="font-mono-num text-[9px] text-emerald-700 font-semibold">{pl.role}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Row: Standings + Weekly Mode */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-3">
        <div className="fm-panel overflow-x-auto">
          <div className="fm-panel-header">
            <span className="fm-panel-title">{isCs ? 'Tabulka konference' : 'Standings'}</span>
            <button type="button" className="btn-flat h-[22px] text-[10.5px]" onClick={() => setPortalTab('league')}>
              {isCs ? 'Celá tabulka' : 'Full Table'}
            </button>
          </div>
          <table className="fm-table">
            <thead>
              <tr>
                <th>#</th>
                <th>{isCs ? 'Klub' : 'Club'}</th>
                <th className="num">Z</th>
                <th className="num">V</th>
                <th className="num">VP/PP</th>
                <th className="num">P</th>
                <th className="num">B</th>
              </tr>
            </thead>
            <tbody>
              {INITIAL_STANDINGS.slice(0, 6).map((t) => (
                <tr key={t.id} className={t.id === 'oilmen' ? 'is-user-team' : ''}>
                  <td className={`font-mono-num font-semibold ${t.pos <= 4 ? 'text-emerald-400' : 'text-[#7d8797]'}`}>
                    {t.pos}
                  </td>
                  <td>
                    <span className="inline-flex items-center gap-2">
                      <ClubCrest clubId={t.id} size={17} />
                      <span className={t.id === 'oilmen' ? 'font-bold text-white' : 'text-[#d6dce6]'}>{t.name}</span>
                    </span>
                  </td>
                  <td className="num">{t.gp}</td>
                  <td className="num">{t.w}</td>
                  <td className="num">{t.ot}</td>
                  <td className="num">{t.l}</td>
                  <td className="num font-bold text-white">{t.pts}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="fm-panel p-3.5 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-2.5">
              <span className="fm-panel-title">{isCs ? 'Týdenní režim tréninku' : 'Weekly Training'}</span>
              <span className="text-[11px] text-emerald-400 font-semibold">{isCs ? 'Důvěra vedení: 84 %' : 'Board: 84%'}</span>
            </div>
            <div className="seg-group w-full grid grid-cols-3 mb-3">
              {(
                [
                  ['intense', isCs ? 'Intenzivní' : 'Intense'],
                  ['balanced', isCs ? 'Vyvážený' : 'Balanced'],
                  ['recovery', isCs ? 'Regenerace' : 'Recovery'],
                ] as const
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setWeeklyPlan(0, mode)}
                  className={`seg-btn ${weeklyPlan[0] === mode ? 'is-active' : ''}`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="space-y-2 text-[11.5px]">
              <div>
                <div className="flex justify-between mb-1">
                  <span>{isCs ? 'Cíl: Postup min. do 2. kola play-off' : 'Goal: Reach Round 2'}</span>
                  <span className="text-emerald-400">{isCs ? 'Na cestě' : 'On track'}</span>
                </div>
                <div className="bar-track"><div className="bar-fill bg-emerald-400" style={{ width: '78%' }} /></div>
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span>{isCs ? 'Rozvoj odchovanců U20' : 'Develop U20 prospects'}</span>
                  <span className="text-sky-400">{isCs ? 'Splněno' : 'Achieved'}</span>
                </div>
                <div className="bar-track"><div className="bar-fill bg-sky-400" style={{ width: '100%' }} /></div>
              </div>
            </div>
          </div>
          <div className="border-t border-white/10 pt-2 mt-3 flex justify-between text-[11px] text-[#7d8797]">
            <span>{isCs ? 'Zdravotní stav kádru: OK' : 'Health: OK'}</span>
            <button
              type="button"
              className="text-sky-400 hover:underline cursor-pointer"
              onClick={() => navigate('training', { trainingTab: 'individual' })}
            >
              {isCs ? 'Individuální trénink' : 'Individual'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
