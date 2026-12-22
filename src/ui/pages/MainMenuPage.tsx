import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronsRight,
  Flag,
  FolderOpen,
  Globe,
  Layers,
  Lock,
  PlusCircle,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { ClubCrest } from '../brand/ClubCrest';
import { useGameStore } from '../../store/useGameStore';
import { usePreferencesStore } from '../../store/usePreferencesStore';
import { NATION_CODES } from '../../engine';
import type { NationCode } from '../../engine';

export function MainMenuPage() {
  const { clubs, navigate, setActiveClubId, startNewCareer, showToast } = useGameStore();
  const { language, toggleLanguage } = usePreferencesStore();
  const isCs = language === 'cs';

  const saveSlots = clubs.filter((c) => ['oilmen', 'royals', 'bears', 'cze'].includes(c.id));
  const [slotIdx, setSlotIdx] = useState(0);
  const [wizardOpen, setWizardOpen] = useState(false);
  const [loadOpen, setLoadOpen] = useState(false);

  const [coachName, setCoachName] = useState('Jakub Novotný');
  const [coachNation, setCoachNation] = useState<NationCode>('CZE');
  const [coachStyle, setCoachStyle] = useState<'youth' | 'tactics' | 'motivator'>('youth');
  const [startClubId, setStartClubId] = useState('royals');

  const currentSlot = saveSlots[slotIdx % saveSlots.length];

  return (
    <div className="menu-screen" style={{ backgroundImage: "url('/assets/arena-hero.jpg')" }}>
      <div className="menu-scrim" />

      {/* Top Menu Utility Bar */}
      <header className="relative z-10 flex flex-wrap items-center justify-between gap-4 px-8 py-5">
        <div className="flex items-baseline gap-2.5">
          <span
            aria-hidden="true"
            className="inline-block w-[5px] h-[28px] bg-[#8ee3c5] rounded-[1px]"
            style={{ transform: 'skewX(-16deg) translateY(3px)' }}
          />
          <span className="font-fm-display text-[32px] font-bold tracking-wider text-slate-50 leading-none">
            HM27
          </span>
          <span className="font-mono-num text-[10.5px] text-[#7d8797] tracking-wider">
            27.2.1 · DESKTOP
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="menu-topbar-pill"
            onClick={() => showToast(isCs ? 'Nastavení desktopu, zvuku a úložiště.' : 'Settings opened.')}
          >
            <Settings className="w-3.5 h-3.5" strokeWidth={1.65} />
            <span>{isCs ? 'Nastavení' : 'Preferences'}</span>
          </button>
          <button
            type="button"
            className="menu-topbar-pill"
            onClick={() => navigate('album', { albumTab: 'editor' })}
          >
            <FolderOpen className="w-3.5 h-3.5" strokeWidth={1.65} />
            <span>JSON Editor</span>
          </button>
          <button type="button" className="menu-topbar-pill" onClick={toggleLanguage}>
            <Globe className="w-3.5 h-3.5" strokeWidth={1.65} />
            <span>{language.toUpperCase()}</span>
          </button>
          <button
            type="button"
            data-testid="menu-enter-portal-btn"
            className="menu-topbar-pill border-[#8ee3c5]/35"
            onClick={() => {
              setActiveClubId(currentSlot.id);
              navigate('portal', { portalTab: 'overview' });
            }}
          >
            <Users className="w-3.5 h-3.5" strokeWidth={1.65} />
            <span>{isCs ? 'Profily trenéra' : 'Manager Profiles'}</span>
            <ChevronsRight className="w-3.5 h-3.5" strokeWidth={1.7} />
          </button>
        </div>
      </header>

      {/* Left Career Hero */}
      <div className="relative z-10 px-8 my-auto max-w-[640px]">
        <div className="flex items-center gap-4">
          <button
            type="button"
            aria-label="Previous save slot"
            onClick={() => setSlotIdx((i) => (i - 1 + saveSlots.length) % saveSlots.length)}
            className="btn-icon w-8 h-8 border border-white/15 bg-black/45"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>

          <ClubCrest clubId={currentSlot.id} size={78} />

          <div className="min-w-0">
            <h1 className="font-fm-display text-[48px] font-bold text-white leading-[0.95] m-0">
              {currentSlot.name}
            </h1>
            <div className="flex items-center gap-2 mt-2 text-[12.5px] text-[#d6dce6]">
              <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
              <span className="font-mono-num text-[11.5px] font-semibold text-white">
                {currentSlot.dateLabel}
              </span>
              <span className="text-[#9aa2b1]">· {currentSlot.recordLabel}</span>
            </div>
            <div className="text-[12px] text-[#8e97a8] mt-0.5">{currentSlot.saveNoteCs}</div>
          </div>

          <button
            type="button"
            aria-label="Next save slot"
            onClick={() => setSlotIdx((i) => (i + 1) % saveSlots.length)}
            className="btn-icon w-8 h-8 border border-white/15 bg-black/45"
          >
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="mt-6 pl-12 flex items-center gap-3">
          <button
            type="button"
            data-testid="menu-load-latest-btn"
            className="btn-menu-mint"
            onClick={() => {
              setActiveClubId(currentSlot.id);
              navigate('portal', { portalTab: 'overview' });
            }}
          >
            <span>{isCs ? 'Načíst poslední kariéru' : 'Load Most Recent Career'}</span>
            <ChevronsRight className="w-4 h-4" strokeWidth={2} />
          </button>
          <span className="font-mono-num text-[11px] text-[#7d8797]">
            SLOT {slotIdx + 1} / {saveSlots.length}
          </span>
        </div>
      </div>

      {/* Bottom 5 Mode Cards Dock */}
      <div className="relative z-10 px-8 pb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <button
            type="button"
            data-testid="menu-new-career-btn"
            onClick={() => setWizardOpen(true)}
            className="menu-mode-card"
          >
            <div className="flex items-center gap-2 text-[#f2f4f8] font-bold text-[13px]">
              <PlusCircle className="w-4 h-4 text-[#8ee3c5]" strokeWidth={1.65} />
              <span>{isCs ? 'Nová kariéra' : 'Start New Game'}</span>
            </div>
            <p className="mt-2 text-[11.5px] text-[#8d96a6] leading-relaxed">
              {isCs
                ? 'Začni v juniorce U20 se zmrazeným profi světem a vystoupej přes farmu až do Hlavní ligy.'
                : 'Forge your path from U20 juniors through the farm to the top league.'}
            </p>
          </button>

          <button
            type="button"
            onClick={() => setLoadOpen(true)}
            className="menu-mode-card"
          >
            <div className="flex items-center gap-2 text-[#f2f4f8] font-bold text-[13px]">
              <FolderOpen className="w-4 h-4 text-[#93c5fd]" strokeWidth={1.65} />
              <span>{isCs ? 'Načíst hru' : 'Load Game'}</span>
            </div>
            <p className="mt-2 text-[11.5px] text-[#8d96a6] leading-relaxed">
              {isCs
                ? 'Otevři uloženou pozici v offline databázi nebo importuj vlastní JSON soupisky.'
                : 'Resume a saved offline career or load a custom JSON world.'}
            </p>
          </button>

          <div className="menu-mode-card is-locked">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-[#a5adbc] font-bold text-[13px]">
                <Globe className="w-4 h-4 text-[#64748b]" strokeWidth={1.65} />
                <span>{isCs ? 'Vlastní sezóna' : 'Sandbox Mode'}</span>
              </span>
              <span className="inline-flex items-center gap-1 text-[9.5px] font-semibold tracking-wider text-[#788191] px-1.5 py-0.5 rounded bg-white/5">
                <Lock className="w-2.5 h-2.5" /> {isCs ? 'BRZY' : 'SOON'}
              </span>
            </div>
            <p className="mt-2 text-[11.5px] text-[#626b7a] leading-relaxed">
              {isCs
                ? 'Přímý start v Hlavní lize bez mládežnického prologu.'
                : 'Direct start in the Pro League without the junior prologue.'}
            </p>
          </div>

          <div className="menu-mode-card is-locked">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-[#a5adbc] font-bold text-[13px]">
                <Layers className="w-4 h-4 text-[#64748b]" strokeWidth={1.65} />
                <span>Fantasy Snake Draft</span>
              </span>
              <span className="inline-flex items-center gap-1 text-[9.5px] font-semibold tracking-wider text-[#788191] px-1.5 py-0.5 rounded bg-white/5">
                <Lock className="w-2.5 h-2.5" /> {isCs ? 'BRZY' : 'SOON'}
              </span>
            </div>
            <p className="mt-2 text-[11.5px] text-[#626b7a] leading-relaxed">
              {isCs
                ? 'Sestav tým snů po kolech z karet hvězd všech 32 organizací ligy.'
                : 'Draft a dream roster round-by-round from all 32 league clubs.'}
            </p>
          </div>

          <div className="menu-mode-card is-locked">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-[#a5adbc] font-bold text-[13px]">
                <Flag className="w-4 h-4 text-[#64748b]" strokeWidth={1.65} />
                <span>{isCs ? 'Národní tým' : 'National Team'}</span>
              </span>
              <span className="inline-flex items-center gap-1 text-[9.5px] font-semibold tracking-wider text-[#788191] px-1.5 py-0.5 rounded bg-white/5">
                <Lock className="w-2.5 h-2.5" /> {isCs ? 'BRZY' : 'SOON'}
              </span>
            </div>
            <p className="mt-2 text-[11.5px] text-[#626b7a] leading-relaxed">
              {isCs
                ? 'Samostatný turnaj 16 hokejových zemí na 1 vítězný zápas.'
                : 'Lead one of 16 nations in a knockout world tournament.'}
            </p>
          </div>
        </div>
      </div>

      {/* New Career Wizard Modal */}
      {wizardOpen ? (
        <div className="modal-scrim" onClick={() => setWizardOpen(false)}>
          <div className="fm-panel w-[540px] max-w-full overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="fm-panel-header">
              <span className="fm-panel-title">{isCs ? 'Nová trenérská kariéra' : 'New Coaching Career'}</span>
              <button type="button" className="btn-icon w-6 h-6" onClick={() => setWizardOpen(false)}>
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="p-4 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10.5px] text-[#7d8797] mb-1">{isCs ? 'Jméno trenéra' : 'Coach Name'}</label>
                  <input
                    value={coachName}
                    onChange={(e) => setCoachName(e.target.value)}
                    className="w-full h-8 px-2.5 rounded bg-[#0e1116] border border-white/10 text-white text-xs focus:outline-none focus:border-sky-400"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] text-[#7d8797] mb-1">{isCs ? 'Národnost' : 'Nationality'}</label>
                  <select
                    value={coachNation}
                    onChange={(e) => setCoachNation(e.target.value as NationCode)}
                    className="w-full h-8 px-2 rounded bg-[#0e1116] border border-white/10 text-white text-xs"
                  >
                    {NATION_CODES.map((code) => (
                      <option key={code} value={code}>{code}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10.5px] text-[#7d8797] mb-1.5">{isCs ? 'Trenérská DNA' : 'Coaching Style'}</label>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      ['youth', isCs ? 'Mentor mládeže' : 'Youth Mentor'],
                      ['tactics', isCs ? 'Systémový taktik' : 'Tactician'],
                      ['motivator', isCs ? 'Motivátor kabiny' : 'Motivator'],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setCoachStyle(id)}
                      className={`btn-flat h-9 ${coachStyle === id ? 'is-active' : ''}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[10.5px] text-[#7d8797] mb-1.5">{isCs ? 'Startovní klub' : 'Starting Club'}</label>
                <div className="grid grid-cols-3 gap-2">
                  {clubs.filter((c) => ['royals', 'bears', 'oilmen'].includes(c.id)).map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setStartClubId(c.id)}
                      className={`p-2.5 rounded border text-left cursor-pointer transition-colors ${
                        startClubId === c.id
                          ? 'bg-white/10 border-[#8ee3c5]'
                          : 'bg-[#101319] border-white/10 hover:bg-white/5'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <ClubCrest clubId={c.id} size={22} />
                        <span className="font-semibold text-white text-[11px] truncate">{c.shortName}</span>
                      </div>
                      <div className="text-[9.5px] text-[#7d8797] mt-1 font-mono-num">{c.tier}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
                <button type="button" className="btn-flat" onClick={() => setWizardOpen(false)}>
                  {isCs ? 'Zrušit' : 'Cancel'}
                </button>
                <button
                  type="button"
                  className="btn-menu-mint h-8 px-4 text-xs"
                  onClick={() => {
                    startNewCareer({ name: coachName, nationality: coachNation, style: coachStyle }, startClubId);
                    setWizardOpen(false);
                  }}
                >
                  {isCs ? 'Podepsat smlouvu' : 'Sign Contract'}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* Load Save Slot Modal */}
      {loadOpen ? (
        <div className="modal-scrim" onClick={() => setLoadOpen(false)}>
          <div className="fm-panel w-[460px] max-w-full overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="fm-panel-header">
              <span className="fm-panel-title">{isCs ? 'Uložené pozice' : 'Saved Careers'}</span>
              <button type="button" className="btn-icon w-6 h-6" onClick={() => setLoadOpen(false)}>
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="p-2 space-y-1">
              {saveSlots.map((slot) => (
                <button
                  key={slot.id}
                  type="button"
                  className="popover-item py-2.5"
                  onClick={() => {
                    setActiveClubId(slot.id);
                    setLoadOpen(false);
                    navigate('portal', { portalTab: 'overview' });
                  }}
                >
                  <span className="flex items-center gap-3">
                    <ClubCrest clubId={slot.id} size={28} />
                    <span>
                      <span className="block font-semibold text-white">{slot.name}</span>
                      <span className="block text-[10.5px] text-[#7d8797] font-mono-num">
                        {slot.dateLabel} · {slot.recordLabel}
                      </span>
                    </span>
                  </span>
                  <span className="text-[11px] text-[#8ee3c5] font-semibold">{isCs ? 'Načíst' : 'Load'}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
