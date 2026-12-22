import { useEffect, useState } from 'react';
import {
  Bookmark,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsRight,
  Globe,
  Inbox,
  Layers,
  Search,
  Settings,
  Wallet,
} from 'lucide-react';
import { ClubCrest } from '../brand/ClubCrest';
import { useGameStore } from '../../store/useGameStore';
import type { AppScreen } from '../../store/useGameStore';
import { usePreferencesStore } from '../../store/usePreferencesStore';

interface SubTabDef {
  id: string;
  labelCs: string;
  labelEn: string;
}

interface NavGroupDef {
  screen: AppScreen;
  labelCs: string;
  labelEn: string;
  subs: SubTabDef[];
}

const NAV_GROUPS: NavGroupDef[] = [
  {
    screen: 'portal',
    labelCs: 'Centrum',
    labelEn: 'Portal',
    subs: [
      { id: 'overview', labelCs: 'Přehled dne', labelEn: 'Overview' },
      { id: 'inbox', labelCs: 'Doručená pošta', labelEn: 'Inbox' },
      { id: 'calendar', labelCs: 'Kalendář & Rozpis', labelEn: 'Calendar' },
      { id: 'league', labelCs: 'Přehled ligy & Play-off', labelEn: 'Competitions' },
    ],
  },
  {
    screen: 'squad',
    labelCs: 'Kádr',
    labelEn: 'Squad',
    subs: [
      { id: 'roster', labelCs: 'Soupiska týmu', labelEn: 'Roster' },
      { id: 'profile', labelCs: 'Profil hráče', labelEn: 'Player Profile' },
      { id: 'depth', labelCs: 'Organizační pyramida', labelEn: 'Depth Chart' },
    ],
  },
  {
    screen: 'tactics',
    labelCs: 'Taktika',
    labelEn: 'Tactics',
    subs: [
      { id: '5v5', labelCs: 'Hra 5 na 5', labelEn: '5v5 Lines' },
      { id: 'pp', labelCs: 'Přesilovky (PP1/PP2)', labelEn: 'Power Play' },
      { id: 'pk', labelCs: 'Oslabení (PK1/PK2)', labelEn: 'Penalty Kill' },
      { id: 'ot', labelCs: 'Prodloužení 3v3 & Nájezdy', labelEn: '3v3 OT & Shootout' },
    ],
  },
  {
    screen: 'training',
    labelCs: 'Trénink',
    labelEn: 'Training',
    subs: [
      { id: 'team', labelCs: 'Týmový plán & Souhra', labelEn: 'Team Schedule' },
      { id: 'individual', labelCs: 'Individuální trénink', labelEn: 'Individual' },
    ],
  },
  {
    screen: 'scouting',
    labelCs: 'Skauting & Trh',
    labelEn: 'Scouting & Market',
    subs: [
      { id: 'scouting', labelCs: 'Skautské centrum', labelEn: 'Scouting Hub' },
      { id: 'trades', labelCs: 'Centrum výměn', labelEn: 'Trade Center' },
      { id: 'draft', labelCs: 'Volní hráči & Draft', labelEn: 'UFA & Draft' },
    ],
  },
  {
    screen: 'club',
    labelCs: 'Klub',
    labelEn: 'Club',
    subs: [
      { id: 'finances', labelCs: 'Finance & Platový strop', labelEn: 'Finances & Cap' },
      { id: 'facilities', labelCs: 'Zázemí & Štáb', labelEn: 'Facilities & Staff' },
      { id: 'trophies', labelCs: 'Vitrína trofejí & Historie', labelEn: 'History & Trophies' },
    ],
  },
  {
    screen: 'album',
    labelCs: 'Album & Svět',
    labelEn: 'Album & World',
    subs: [
      { id: 'album', labelCs: 'Trenérské album', labelEn: 'Coach Album' },
      { id: 'cardlab', labelCs: 'Laboratoř edic karet', labelEn: 'Card Lab' },
      { id: 'editor', labelCs: 'JSON Editor & Svět', labelEn: 'World Editor' },
    ],
  },
];

export function DualTierHeader() {
  const {
    screen,
    portalTab,
    squadTab,
    tacticsTab,
    trainingTab,
    scoutingTab,
    clubTab,
    albumTab,
    matchTab,
    activeClubId,
    clubs,
    inbox,
    players,
    dayOffset,
    historyIdx,
    history,
    navigate,
    goBack,
    goForward,
    setActiveClubId,
    setPortalTab,
    setSquadTab,
    setTacticsTab,
    setTrainingTab,
    setScoutingTab,
    setClubTab,
    setAlbumTab,
    setMatchTab,
    advanceDays,
    setSearchOpen,
    showToast,
  } = useGameStore();

  const { language, toggleLanguage } = usePreferencesStore();
  const isCs = language === 'cs';
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  const activeClub = clubs.find((c) => c.id === activeClubId) ?? clubs[0];
  const unreadCount = inbox.filter((m) => m.unread).length;

  // Dynamic cap calculation for Pro club
  const proPlayers = players.filter((p) => p.playingTeamId === 'oilmen' && p.leagueTier === 'PRO');
  const capSpent = proPlayers.reduce((sum, p) => sum + p.contract.salaryUsd, 0);
  const capSpaceM = Math.max(0, (88_000_000 - capSpent) / 1_000_000);

  useEffect(() => {
    const close = () => setOpenMenu(null);
    window.addEventListener('click', close);
    return () => window.removeEventListener('click', close);
  }, []);

  const getActiveSub = (scr: AppScreen): string => {
    switch (scr) {
      case 'portal': return portalTab;
      case 'squad': return squadTab;
      case 'tactics': return tacticsTab;
      case 'training': return trainingTab;
      case 'scouting': return scoutingTab;
      case 'club': return clubTab;
      case 'album': return albumTab;
      case 'match': return matchTab;
      default: return '';
    }
  };

  const handlePickSub = (scr: AppScreen, subId: string) => {
    setOpenMenu(null);
    if (scr === 'portal') navigate('portal', { portalTab: subId as typeof portalTab });
    if (scr === 'squad') navigate('squad', { squadTab: subId as typeof squadTab });
    if (scr === 'tactics') navigate('tactics', { tacticsTab: subId as typeof tacticsTab });
    if (scr === 'training') navigate('training', { trainingTab: subId as typeof trainingTab });
    if (scr === 'scouting') navigate('scouting', { scoutingTab: subId as typeof scoutingTab });
    if (scr === 'club') navigate('club', { clubTab: subId as typeof clubTab });
    if (scr === 'album') navigate('album', { albumTab: subId as typeof albumTab });
    if (scr === 'match') navigate('match', { matchTab: subId as typeof matchTab });
  };

  const activeGroup = NAV_GROUPS.find((g) => g.screen === screen);
  const tier2Subs: SubTabDef[] =
    screen === 'match'
      ? [
          { id: 'live', labelCs: 'Živý 2D Přenos', labelEn: 'Live 2D Match' },
          { id: 'intermission', labelCs: 'Přestávka v kabině', labelEn: 'Intermission' },
          { id: 'postmatch', labelCs: 'Pozápasový souhrn', labelEn: 'Post-Match Report' },
        ]
      : activeGroup?.subs ?? [];

  const switchableClubIds = ['oilmen', 'royals', 'bears', 'cze'];
  const switchableClubs = clubs.filter((c) => switchableClubIds.includes(c.id));

  return (
    <header className="shell-header">
      <div className="shell-tier1">
        {/* Left History + Club Context Switcher + 7 Split-Button Nav Sections */}
        <div className="flex items-center gap-1 min-w-0">
          <button
            type="button"
            className="btn-icon"
            disabled={historyIdx <= 0}
            onClick={goBack}
            aria-label={isCs ? 'Zpět' : 'Back'}
          >
            <ChevronLeft className="w-4 h-4" strokeWidth={1.7} />
          </button>
          <button
            type="button"
            className="btn-icon"
            disabled={historyIdx >= history.length - 1}
            onClick={goForward}
            aria-label={isCs ? 'Vpřed' : 'Forward'}
          >
            <ChevronRight className="w-4 h-4" strokeWidth={1.7} />
          </button>

          {/* Club / National Context Switcher */}
          <div className="relative mx-1.5" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              data-testid="club-context-switcher"
              onClick={() => setOpenMenu((m) => (m === 'club' ? null : 'club'))}
              className="flex items-center gap-1.5 px-1.5 py-1 rounded hover:bg-white/10 cursor-pointer transition-colors"
              title={activeClub.name}
            >
              <ClubCrest clubId={activeClub.id} size={29} />
              <ChevronDown className="w-3 h-3 text-[#9aa2b1]" strokeWidth={1.7} />
            </button>

            {openMenu === 'club' ? (
              <div className="popover-menu min-w-[260px]">
                <div className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#666f7e]">
                  {isCs ? 'Kontext kariéry (přebarví lištu)' : 'Career Context'}
                </div>
                {switchableClubs.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className="popover-item"
                    onClick={() => {
                      setActiveClubId(c.id);
                      setOpenMenu(null);
                      showToast(isCs ? `Přepnuto na ${c.name}` : `Switched to ${c.name}`);
                    }}
                  >
                    <span className="flex items-center gap-2.5">
                      <ClubCrest clubId={c.id} size={22} />
                      <span>
                        <span className="block font-semibold text-white leading-tight">{c.name}</span>
                        <span className="block text-[10px] text-[#7d8797]">{c.tier}</span>
                      </span>
                    </span>
                    {c.id === activeClubId ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : null}
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <nav className="flex items-center flex-nowrap" aria-label="Primary Navigation">
            {NAV_GROUPS.map((group) => {
              const isActive = screen === group.screen;
              const ddKey = `nav-${group.screen}`;
              return (
                <div
                  key={group.screen}
                  className="relative"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className={`nav-primary-group ${isActive ? 'is-active' : ''}`}>
                    <button
                      type="button"
                      data-testid={`nav-primary-${group.screen}`}
                      onClick={() => {
                        setOpenMenu(null);
                        navigate(group.screen);
                      }}
                      className="nav-primary-label"
                    >
                      {isCs ? group.labelCs : group.labelEn}
                    </button>
                    <button
                      type="button"
                      data-testid={`nav-caret-${group.screen}`}
                      aria-label={`${isCs ? group.labelCs : group.labelEn} menu`}
                      onClick={() => setOpenMenu((m) => (m === ddKey ? null : ddKey))}
                      className="nav-primary-caret"
                    >
                      <ChevronDown className="w-3 h-3" strokeWidth={1.7} />
                    </button>
                  </div>

                  {openMenu === ddKey ? (
                    <div className="popover-menu">
                      {group.subs.map((sub) => (
                        <button
                          key={sub.id}
                          type="button"
                          className="popover-item"
                          onClick={() => handlePickSub(group.screen, sub.id)}
                        >
                          <span>{isCs ? sub.labelCs : sub.labelEn}</span>
                          {screen === group.screen && getActiveSub(group.screen) === sub.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : null}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </nav>
        </div>

        {/* Right System Controls + Date + CTA */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            data-testid="global-search-btn"
            onClick={() => setSearchOpen(true)}
            className="btn-flat text-[#a5adbc] px-2"
            aria-label={isCs ? 'Hledat' : 'Search'}
            title={isCs ? 'Hledat (Ctrl+K)' : 'Search (Ctrl+K)'}
          >
            <Search className="w-3.5 h-3.5" strokeWidth={1.65} />
            <span className="hidden 2xl:inline">{isCs ? 'Hledat' : 'Search'}</span>
            <span className="hidden 2xl:inline font-mono-num text-[9.5px] text-[#666f7e] px-1 rounded bg-white/5">Ctrl+K</span>
          </button>

          <button
            type="button"
            data-testid="toggle-language-btn"
            onClick={toggleLanguage}
            className="btn-flat font-mono-num px-2"
            title={isCs ? 'Přepnout jazyk CZ / EN' : 'Toggle CZ / EN'}
          >
            <Globe className="w-3.5 h-3.5" strokeWidth={1.65} />
            <span>{language.toUpperCase()}</span>
          </button>

          <button
            type="button"
            className="btn-icon hidden xl:inline-flex"
            onClick={() => showToast(isCs ? 'Záložky: M. McDairmid, Skauting U18, Platový strop' : 'Bookmarks updated')}
            aria-label="Bookmarks"
          >
            <Bookmark className="w-3.5 h-3.5" strokeWidth={1.65} />
          </button>

          <button
            type="button"
            className="btn-icon"
            onClick={() => navigate('menu')}
            title={isCs ? 'Hlavní menu' : 'Main Menu'}
            aria-label="Main Menu"
          >
            <Settings className="w-3.5 h-3.5" strokeWidth={1.65} />
          </button>

          <div className="w-px h-5 bg-white/10 mx-1 hidden sm:block" />

          <div className="text-right leading-tight pr-1 hidden sm:block">
            <div className="font-mono-num text-[11px] font-semibold text-[#f2f4f8]">
              {dayOffset === 0 ? activeClub.dateLabel : `${activeClub.dateLabel} (+${dayOffset}d)`}
            </div>
            <div className="text-[10px] text-[#9aa2b1]">
              {isCs ? activeClub.nextMatchShortCs : activeClub.nextMatchShortEn}
            </div>
          </div>

          <button
            type="button"
            data-testid="primary-cta-btn"
            onClick={() => {
              if (screen === 'match') {
                setMatchTab(matchTab === 'live' ? 'intermission' : matchTab === 'intermission' ? 'postmatch' : 'live');
              } else {
                navigate('match', { matchTab: 'live' });
              }
            }}
            className={`btn-cta-platinum ${screen === 'match' ? 'is-matchday' : ''}`}
          >
            <span>
              {screen === 'match'
                ? matchTab === 'live'
                  ? isCs ? 'Přestávka' : 'Intermission'
                  : matchTab === 'intermission'
                    ? isCs ? 'Konec zápasu' : 'Full Time'
                    : isCs ? 'Zpět na led' : 'Back Live'
                : isCs ? 'Hrát zápas' : 'Matchday'}
            </span>
            <ChevronsRight className="w-3.5 h-3.5" strokeWidth={2} />
          </button>
        </div>
      </div>

      {/* Tier 2 Contextual Sub-Bar ("Složky") */}
      <div className="shell-tier2">
        <div className="flex items-center gap-1 overflow-x-auto min-w-0">
          <span className="font-semibold text-white pr-2.5 mr-1 border-r border-white/10 whitespace-nowrap text-[11.5px]">
            {screen === 'match'
              ? isCs ? 'Zápasový den' : 'Matchday'
              : activeGroup
                ? isCs ? activeGroup.labelCs : activeGroup.labelEn
                : ''}
          </span>
          {tier2Subs.map((sub) => {
            const isActive = getActiveSub(screen) === sub.id;
            return (
              <button
                key={sub.id}
                type="button"
                data-testid={`nav-sub-${screen}-${sub.id}`}
                onClick={() => {
                  if (screen === 'portal') setPortalTab(sub.id as typeof portalTab);
                  if (screen === 'squad') setSquadTab(sub.id as typeof squadTab);
                  if (screen === 'tactics') setTacticsTab(sub.id as typeof tacticsTab);
                  if (screen === 'training') setTrainingTab(sub.id as typeof trainingTab);
                  if (screen === 'scouting') setScoutingTab(sub.id as typeof scoutingTab);
                  if (screen === 'club') setClubTab(sub.id as typeof clubTab);
                  if (screen === 'album') setAlbumTab(sub.id as typeof albumTab);
                  if (screen === 'match') setMatchTab(sub.id as typeof matchTab);
                }}
                className={`nav-sub ${isActive ? 'is-active' : ''}`}
              >
                {isCs ? sub.labelCs : sub.labelEn}
              </button>
            );
          })}
        </div>

        <div className="hidden md:flex items-center gap-2 shrink-0">
          <div className="seg-group">
            <button type="button" className="seg-btn" onClick={() => advanceDays(1)}>+1d</button>
            <button type="button" className="seg-btn" onClick={() => advanceDays(7)}>+7d</button>
            <button type="button" className="seg-btn" onClick={() => navigate('match', { matchTab: 'live' })}>
              {isCs ? 'Zápas' : 'Match'}
            </button>
          </div>
          <button
            type="button"
            onClick={() => navigate('portal', { portalTab: 'inbox' })}
            className="btn-icon w-auto px-1.5 gap-1 text-[11px] text-[#cbd5e1]"
            title={isCs ? 'Nepřečtené zprávy' : 'Unread messages'}
          >
            <Inbox className="w-3.5 h-3.5" strokeWidth={1.65} />
            <span className="font-mono-num">{unreadCount}</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('club', { clubTab: 'finances' })}
            className="btn-icon w-auto px-1.5 gap-1 text-[11px] text-emerald-400"
            title={isCs ? 'Volný prostor pod stropem' : 'Cap space'}
          >
            <Wallet className="w-3.5 h-3.5" strokeWidth={1.65} />
            <span className="font-mono-num">${capSpaceM.toFixed(2)}M</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('album', { albumTab: 'album' })}
            className="btn-icon w-auto px-1.5 gap-1 text-[11px] text-amber-400"
            title={isCs ? 'Trenérské album' : 'Coach Album'}
          >
            <Layers className="w-3.5 h-3.5" strokeWidth={1.65} />
            <span className="font-mono-num">+1</span>
          </button>
        </div>
      </div>
    </header>
  );
}
