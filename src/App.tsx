import { useEffect, useState } from 'react';
import { Search, X } from 'lucide-react';
import { computePlayerOvr } from './engine';
import { useGameStore } from './store/useGameStore';
import { DualTierHeader } from './ui/layout/DualTierHeader';
import { AlbumWorldPage } from './ui/pages/AlbumWorldPage';
import { ClubPage } from './ui/pages/ClubPage';
import { MainMenuPage } from './ui/pages/MainMenuPage';
import { MatchdayPage } from './ui/pages/MatchdayPage';
import { PortalPage } from './ui/pages/PortalPage';
import { ScoutingMarketPage } from './ui/pages/ScoutingMarketPage';
import { SquadPage } from './ui/pages/SquadPage';
import { TacticsPage } from './ui/pages/TacticsPage';
import { TrainingPage } from './ui/pages/TrainingPage';
import { FlagBadge } from './ui/cards/FlagBadge';

export default function App() {
  const {
    screen,
    activeClubId,
    clubs,
    players,
    searchOpen,
    toastMessage,
    setSearchOpen,
    selectPlayer,
    showToast,
  } = useGameStore();

  const [query, setQuery] = useState('');
  const activeClub = clubs.find((c) => c.id === activeClubId) ?? clubs[0];

  // Apply dynamic club header wash tokens
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--club-accent', activeClub.primaryColor);
    root.style.setProperty('--club-accent-sec', activeClub.secondaryColor);
    root.style.setProperty('--club-wash-rgb', activeClub.washRgb);
  }, [activeClub]);

  // Global Ctrl+K Search shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(!useGameStore.getState().searchOpen);
      } else if (e.key === 'Escape' && useGameStore.getState().searchOpen) {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setSearchOpen]);

  // Auto-dismiss toast
  useEffect(() => {
    if (!toastMessage) return;
    const id = window.setTimeout(() => showToast(null), 2600);
    return () => window.clearTimeout(id);
  }, [toastMessage, showToast]);

  const searchHits = query.trim()
    ? players.filter((p) =>
        `${p.firstName} ${p.lastName} ${p.position} ${p.role}`.toLowerCase().includes(query.toLowerCase()),
      )
    : players.slice(0, 6);

  return (
    <div className="fm-app">
      {screen === 'menu' ? (
        <MainMenuPage />
      ) : (
        <>
          <DualTierHeader />
          <main className="flex-1 min-w-0">
            {screen === 'portal' ? <PortalPage /> : null}
            {screen === 'squad' ? <SquadPage /> : null}
            {screen === 'tactics' ? <TacticsPage /> : null}
            {screen === 'training' ? <TrainingPage /> : null}
            {screen === 'scouting' ? <ScoutingMarketPage /> : null}
            {screen === 'club' ? <ClubPage /> : null}
            {screen === 'album' ? <AlbumWorldPage /> : null}
            {screen === 'match' ? <MatchdayPage /> : null}
          </main>
        </>
      )}

      {/* Global Search Modal (Ctrl+K) */}
      {searchOpen ? (
        <div className="modal-scrim" onClick={() => setSearchOpen(false)}>
          <div className="fm-panel w-[500px] max-w-full overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-2 px-3 py-2.5 border-b border-white/10">
              <Search className="w-4 h-4 text-[#7d8797]" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Hledat hráče, pozici nebo roli..."
                className="flex-1 bg-transparent border-none outline-none text-white text-sm"
              />
              <button type="button" className="btn-icon w-6 h-6" onClick={() => setSearchOpen(false)}>
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="p-1.5 max-h-[360px] overflow-y-auto">
              {searchHits.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="popover-item py-2"
                  onClick={() => {
                    selectPlayer(p.id, true);
                    setSearchOpen(false);
                    setQuery('');
                  }}
                >
                  <span className="flex items-center gap-2.5">
                    <FlagBadge nation={p.nationality} />
                    <span>
                      <strong className="text-white">{p.firstName} {p.lastName}</strong>
                      <span className="text-[#7d8797] text-[11px] ml-2">{p.position} · {p.role}</span>
                    </span>
                  </span>
                  <span className="font-mono-num text-amber-300 font-bold">
                    {computePlayerOvr(p.position, p.role, p.attributes)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {/* Toast Notification */}
      {toastMessage ? (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[180] px-4 py-2 rounded bg-[#1b1f27] border border-white/15 text-[#f2f4f8] text-xs shadow-xl"
        >
          {toastMessage}
        </div>
      ) : null}
    </div>
  );
}
