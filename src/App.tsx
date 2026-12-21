import { useMemo, useState } from 'react';
import { Activity, Check, Globe, Layers, LayoutGrid, RefreshCw, Shirt } from 'lucide-react';
import {
  GOALIE_ATTRIBUTE_GROUPS,
  SKATER_ATTRIBUTE_GROUPS,
  computePlayerOvr,
  resolveCardVisualSurface,
  resolveMaterialRarity,
} from './engine';
import type { GoalieAttributes, SkaterAttributes, TrainingFocus } from './engine';
import { getDictionary } from './i18n';
import { usePreferencesStore } from './store/usePreferencesStore';
import { PREVIEW_CLUBS } from './data/clubsPreview';
import { INITIAL_SHOWCASE_PLAYERS } from './data/phase1SamplePlayers';
import type { ShowcasePlayerEntry } from './data/phase1SamplePlayers';
import { PlayerCard } from './ui/cards/PlayerCard';
import { FlagBadge } from './ui/cards/FlagBadge';
import { CareerCardProposals } from './ui/cards/CareerCardProposals';
import { AttributeCardProposals } from './ui/cards/AttributeCardProposals';
import type { SkaterPlayer } from './engine';

type PositionGroupFilter = 'ALL' | 'F' | 'D' | 'G';
type WorkbenchView = 'attributes' | 'attr-proposals' | 'career';

function getPositionGroup(pos: string): 'F' | 'D' | 'G' {
  if (pos === 'G') return 'G';
  if (pos === 'LD' || pos === 'RD') return 'D';
  return 'F';
}

function getShowcaseClubCode(teamId: string, clubName: string): string {
  const matched = PREVIEW_CLUBS.find((c) => c.id === teamId);
  if (matched) return matched.code;
  return clubName.replace(/[^a-zA-ZÀ-ž0-9]/g, '').toUpperCase().slice(0, 3) || 'CLB';
}

export default function App() {
  const {
    language,
    cardArtMode,
    selectedClubId,
    toggleLanguage,
    setCardArtMode,
    setSelectedClubId,
  } = usePreferencesStore();

  const dict = getDictionary(language);

  const [entries, setEntries] = useState<ShowcasePlayerEntry[]>(() => [
    ...INITIAL_SHOWCASE_PLAYERS,
  ]);
  const [activeView, setActiveView] = useState<WorkbenchView>('attributes');
  const [posFilter, setPosFilter] = useState<PositionGroupFilter>('ALL');
  const [selectedPlayerId, setSelectedPlayerId] = useState<string>(
    INITIAL_SHOWCASE_PLAYERS[0].player.id,
  );
  const [inspectorFlipped, setInspectorFlipped] = useState(false);
  const [galleryFlippedMap, setGalleryFlippedMap] = useState<Record<string, boolean>>({});

  const activeClubTheme = useMemo(
    () => PREVIEW_CLUBS.find((c) => c.id === selectedClubId) ?? PREVIEW_CLUBS[0],
    [selectedClubId],
  );

  const filteredEntries = useMemo(() => {
    if (posFilter === 'ALL') return entries;
    return entries.filter((item) => getPositionGroup(item.player.position) === posFilter);
  }, [entries, posFilter]);

  const activeEntry = useMemo(() => {
    const inFiltered = filteredEntries.find((e) => e.player.id === selectedPlayerId);
    return inFiltered ?? filteredEntries[0] ?? entries[0];
  }, [entries, filteredEntries, selectedPlayerId]);

  const handleTrainingFocusChange = (playerId: string, focus: TrainingFocus) => {
    setEntries((prev) =>
      prev.map((entry) =>
        entry.player.id === playerId
          ? { ...entry, player: { ...entry.player, trainingFocus: focus } }
          : entry,
      ),
    );
  };

  const handleFlipAll = () => {
    const next = !inspectorFlipped;
    setInspectorFlipped(next);
    const updated: Record<string, boolean> = {};
    for (const entry of entries) {
      updated[entry.player.id] = next;
    }
    setGalleryFlippedMap(updated);
  };

  const activePlayer = activeEntry.player;
  const isUnscouted =
    !activePlayer.scouting.isFullyScouted && Boolean(activePlayer.scouting.ovrRange);

  const full24Groups =
    activePlayer.position === 'G'
      ? GOALIE_ATTRIBUTE_GROUPS.map((g) => ({
          key: g.groupKey,
          title: dict.goalieGroupNames[g.groupKey],
          items: g.attributes.map((attrKey) => ({
            key: attrKey,
            label: dict.goalieAttributes[attrKey],
            val: (activePlayer.attributes as GoalieAttributes)[attrKey],
          })),
        }))
      : SKATER_ATTRIBUTE_GROUPS.map((g) => ({
          key: g.groupKey,
          title: dict.skaterGroupNames[g.groupKey],
          items: g.attributes.map((attrKey) => ({
            key: attrKey,
            label: dict.skaterAttributes[attrKey],
            val: (activePlayer.attributes as SkaterAttributes)[attrKey],
          })),
        }));

  return (
    <div className="min-h-screen flex flex-col">
      {/* Sticky Frosted Header */}
      <header className="frosted-bar sticky top-0 z-50 px-4 sm:px-6 py-3">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-3">
          {/* Brand & Active Club Context */}
          <div className="flex items-center gap-3.5">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center font-display font-bold text-sm text-white shadow-xs shrink-0 transition-colors"
              style={{ backgroundColor: activeClubTheme.primaryColor }}
            >
              {activeClubTheme.code}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display font-bold text-lg text-[#0F172A] leading-none">
                  {dict.ui.appTitle}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-[#F1F5F9] border border-[#E2E8F0] text-[11px] font-medium text-[#334155]">
                  {dict.ui.phaseBadge}
                </span>
              </div>
              <p className="text-xs text-[#64748B] mt-1">
                {activeClubTheme.name} ·{' '}
                {language === 'cs' ? activeClubTheme.leagueCs : activeClubTheme.leagueEn}
              </p>
            </div>
          </div>

          {/* Controls: View Switcher + Radar/Jersey Switcher + Flip All + Club Theme + CZ/EN */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div
              role="group"
              aria-label="Card Deck Type"
              className="inline-flex items-center p-0.5 rounded-lg bg-[#F1F5F9] border border-[#E2E8F0]"
            >
              <button
                type="button"
                data-testid="view-tab-attributes"
                onClick={() => setActiveView('attributes')}
                className={`px-3 py-1.5 rounded-md font-medium inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                  activeView === 'attributes'
                    ? 'bg-[#0F172A] text-white shadow-xs font-semibold'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" strokeWidth={1.7} />
                <span>
                  {language === 'cs' ? 'Atributové karty' : 'Attribute Cards'}
                </span>
              </button>
              <button
                type="button"
                data-testid="view-tab-attr-proposals"
                onClick={() => setActiveView('attr-proposals')}
                className={`px-3 py-1.5 rounded-md font-medium inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                  activeView === 'attr-proposals'
                    ? 'bg-[#0F172A] text-white shadow-xs font-semibold'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                <span>
                  {language === 'cs' ? 'Atributové návrhy (5)' : 'Attribute Styles (5)'}
                </span>
              </button>
              <button
                type="button"
                data-testid="view-tab-career"
                onClick={() => setActiveView('career')}
                className={`px-3 py-1.5 rounded-md font-medium inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                  activeView === 'career'
                    ? 'bg-[#0F172A] text-white shadow-xs font-semibold'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                <span>
                  {language === 'cs' ? 'Kariérní karty (5 návrhů)' : 'Career Cards (5 options)'}
                </span>
              </button>
            </div>

            {activeView === 'attributes' || activeView === 'attr-proposals' ? (
              <>
                <div
                  role="group"
                  aria-label="Card Centerpiece Style"
                  className="inline-flex items-center p-0.5 rounded-lg bg-[#F1F5F9] border border-[#E2E8F0]"
                >
                  <button
                    type="button"
                    data-testid="toggle-art-combined"
                    onClick={() => setCardArtMode('combined')}
                    className={`px-3 py-1.5 rounded-md font-medium inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                      cardArtMode === 'combined'
                        ? 'bg-white text-[#0F172A] shadow-xs font-semibold'
                        : 'text-[#64748B] hover:text-[#0F172A]'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" strokeWidth={1.7} />
                    <span>{dict.ui.artModeCombined}</span>
                  </button>
                  <button
                    type="button"
                    data-testid="toggle-art-radar"
                    onClick={() => setCardArtMode('radar')}
                    className={`px-3 py-1.5 rounded-md font-medium inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                      cardArtMode === 'radar'
                        ? 'bg-white text-[#0F172A] shadow-xs font-semibold'
                        : 'text-[#64748B] hover:text-[#0F172A]'
                    }`}
                  >
                    <Activity className="w-3.5 h-3.5" strokeWidth={1.7} />
                    <span>{dict.ui.artModeRadar}</span>
                  </button>
                  <button
                    type="button"
                    data-testid="toggle-art-jersey"
                    onClick={() => setCardArtMode('jersey')}
                    className={`px-3 py-1.5 rounded-md font-medium inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                      cardArtMode === 'jersey'
                        ? 'bg-white text-[#0F172A] shadow-xs font-semibold'
                        : 'text-[#64748B] hover:text-[#0F172A]'
                    }`}
                  >
                    <Shirt className="w-3.5 h-3.5" strokeWidth={1.7} />
                    <span>{dict.ui.artModeJersey}</span>
                  </button>
                </div>

                {activeView === 'attributes' ? (
                  <button
                    type="button"
                    onClick={handleFlipAll}
                    className="px-3 py-1.5 rounded-lg bg-white border border-[#E2E8F0] hover:bg-[#F8FAFC] text-[#0F172A] font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5" strokeWidth={1.7} />
                    <span>{dict.ui.flipAllCards}</span>
                  </button>
                ) : null}
              </>
            ) : null}

            <select
              aria-label={dict.ui.clubAccentLabel}
              value={selectedClubId}
              onChange={(e) => setSelectedClubId(e.target.value)}
              className="bg-white border border-[#E2E8F0] text-[#0F172A] px-2.5 py-1.5 rounded-lg font-medium cursor-pointer focus:outline-none focus:ring-2 focus:ring-slate-300"
            >
              {PREVIEW_CLUBS.map((club) => (
                <option key={club.id} value={club.id}>
                  {club.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              data-testid="toggle-language-btn"
              onClick={toggleLanguage}
              className="px-3 py-1.5 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] text-white font-mono-num font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Globe className="w-3.5 h-3.5" strokeWidth={1.7} />
              <span>{language.toUpperCase()}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Split-View Desktop Workspace */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6">
        {activeView === 'career' ? (
          <CareerCardProposals language={language} />
        ) : activeView === 'attr-proposals' ? (
          <AttributeCardProposals
            samplePlayer={
              (entries.find((e) => e.player.position !== 'G')?.player ??
                entries[0].player) as SkaterPlayer
            }
            clubs={PREVIEW_CLUBS}
            selectedClubId={selectedClubId}
            onSelectClub={setSelectedClubId}
            language={language}
            artMode={cardArtMode}
          />
        ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT 7 COLS: 6 Material Editions & Squad Cards Grid */}
          <section className="lg:col-span-7 space-y-4">
            <div className="surface-panel p-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display font-bold text-xl text-[#0F172A]">
                  {dict.ui.galleryHeading}
                </h2>
                <p className="text-xs text-[#64748B] mt-0.5">{dict.ui.gallerySubheading}</p>
              </div>

              <div className="inline-flex p-0.5 rounded-lg bg-[#F1F5F9] border border-[#E2E8F0] text-xs font-medium">
                {(
                  [
                    ['ALL', dict.ui.filterAll],
                    ['F', dict.ui.filterForwards],
                    ['D', dict.ui.filterDefense],
                    ['G', dict.ui.filterGoalies],
                  ] as const
                ).map(([filterKey, label]) => (
                  <button
                    key={filterKey}
                    type="button"
                    data-testid={`filter-pos-${filterKey}`}
                    onClick={() => setPosFilter(filterKey)}
                    className={`px-3 py-1 rounded-md cursor-pointer transition-all ${
                      posFilter === filterKey
                        ? 'bg-white text-[#0F172A] shadow-xs font-semibold'
                        : 'text-[#64748B] hover:text-[#0F172A]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {filteredEntries.map((entry) => {
                const isSelected = entry.player.id === activePlayer.id;
                const ovr = computePlayerOvr(
                  entry.player.position,
                  entry.player.role,
                  entry.player.attributes,
                );
                const rarity = resolveMaterialRarity(
                  ovr,
                  entry.player.age,
                  entry.player.leagueTier,
                );
                const surface = resolveCardVisualSurface(rarity, entry.player.activeMilestone);
                const cardFlipped = Boolean(galleryFlippedMap[entry.player.id]);

                return (
                  <div
                    key={entry.player.id}
                    className={`p-3 rounded-2xl transition-all ${
                      isSelected
                        ? 'bg-white/90 ring-2 ring-slate-900/15 shadow-sm'
                        : 'hover:bg-white/50'
                    }`}
                  >
                    <PlayerCard
                      player={entry.player}
                      clubName={language === 'cs' ? entry.clubNameCs : entry.clubNameEn}
                      clubCode={getShowcaseClubCode(
                        entry.player.playingTeamId,
                        language === 'cs' ? entry.clubNameCs : entry.clubNameEn,
                      )}
                      primaryColor={entry.accentPrimary}
                      secondaryColor={entry.accentSecondary}
                      language={language}
                      artMode={cardArtMode}
                      flipped={cardFlipped}
                      onFlipChange={(next) => {
                        setSelectedPlayerId(entry.player.id);
                        setGalleryFlippedMap((prev) => ({
                          ...prev,
                          [entry.player.id]: next,
                        }));
                      }}
                      onTrainingFocusChange={handleTrainingFocusChange}
                      className="h-[404px] max-w-[292px]"
                    />

                    <div className="mt-2.5 px-2 flex items-center justify-between text-xs">
                      <span className="text-[#64748B] truncate">
                        {dict.surfaces[surface].materialNote}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedPlayerId(entry.player.id)}
                        className={`px-2.5 py-1 rounded-md font-medium shrink-0 cursor-pointer transition-colors inline-flex items-center gap-1 ${
                          isSelected
                            ? 'bg-[#0F172A] text-white'
                            : 'bg-[#F1F5F9] text-[#334155] hover:bg-[#E2E8F0]'
                        }`}
                      >
                        {isSelected ? <Check className="w-3 h-3" strokeWidth={2} /> : null}
                        <span>
                          {isSelected
                            ? dict.ui.selectCardHint
                            : `${entry.player.lastName} #${entry.player.jerseyNumber}`}
                        </span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* RIGHT 5 COLS: Pinned 3D Card Inspector & Full 24-Attribute FM Matrix */}
          <aside className="lg:col-span-5 lg:sticky lg:top-[76px] space-y-4">
            <div className="surface-panel p-5">
              <div className="flex items-start justify-between gap-2 mb-4">
                <div>
                  <h2 className="font-display font-bold text-lg text-[#0F172A]">
                    {dict.ui.inspectorHeading}
                  </h2>
                  <p className="text-xs text-[#64748B] mt-0.5">{dict.ui.inspectorSubheading}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setInspectorFlipped((f) => !f)}
                  className="px-3 py-1.5 rounded-lg bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#0F172A] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors shrink-0"
                >
                  <RefreshCw className="w-3.5 h-3.5" strokeWidth={1.7} />
                  <span>{inspectorFlipped ? dict.ui.flipToFront : dict.ui.flipToBack}</span>
                </button>
              </div>

              <PlayerCard
                player={activePlayer}
                clubName={language === 'cs' ? activeEntry.clubNameCs : activeEntry.clubNameEn}
                clubCode={activeClubTheme.code}
                primaryColor={activeClubTheme.primaryColor}
                secondaryColor={activeClubTheme.secondaryColor}
                language={language}
                artMode={cardArtMode}
                flipped={inspectorFlipped}
                onFlipChange={setInspectorFlipped}
                onTrainingFocusChange={handleTrainingFocusChange}
                className="h-[420px] max-w-[304px]"
              />

              {/* Milestone Badges Strip if Earned */}
              {activePlayer.milestoneEditions.length > 0 ? (
                <div className="mt-4 pt-3 border-t border-[#E2E8F0] flex flex-wrap items-center gap-1.5">
                  {activePlayer.milestoneEditions.map((ms) => (
                    <span
                      key={ms}
                      className="px-2.5 py-0.5 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] text-[11px] font-medium text-[#334155]"
                    >
                      {dict.milestones[ms]}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>

            {/* Complete 24-Attribute FM Matrix */}
            <div className="surface-panel p-5">
              <div className="flex items-center justify-between pb-3 mb-3.5 border-b border-[#E2E8F0]">
                <div className="flex items-center gap-2">
                  <FlagBadge nation={activePlayer.nationality} />
                  <h3 className="font-display font-bold text-sm text-[#0F172A]">
                    {dict.ui.full24MatrixHeading}
                  </h3>
                </div>
                <span className="font-mono-num text-xs text-[#64748B]">
                  {activePlayer.heightCm} cm · {activePlayer.weightKg} kg
                </span>
              </div>

              {isUnscouted ? (
                <div className="mb-3 px-3 py-2 rounded-lg bg-[#F0F9FF] border border-[#BAE6FD] text-xs text-[#0369A1]">
                  {dict.ui.unscoutedNotice}
                </div>
              ) : null}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {full24Groups.map((group) => (
                  <div
                    key={group.key}
                    className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1.5"
                  >
                    <div className="font-display font-semibold text-xs text-[#0F172A] pb-1 border-b border-[#E2E8F0]">
                      {group.title}
                    </div>
                    {group.items.map((attr) => (
                      <div
                        key={attr.key}
                        className="flex items-center justify-between text-[11px]"
                      >
                        <span className="text-[#475569] truncate pr-2">{attr.label}</span>
                        <span className="font-mono-num font-semibold text-[#0F172A]">
                          {isUnscouted
                            ? `${Math.max(40, attr.val - 5)}–${Math.min(99, attr.val + 4)}`
                            : attr.val}
                        </span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
        )}
      </main>
    </div>
  );
}
