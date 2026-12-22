import { useState } from 'react';
import { Download, RefreshCw, Upload } from 'lucide-react';
import { PREVIEW_CLUBS } from '../../data/clubsPreview';
import { INITIAL_SHOWCASE_PLAYERS } from '../../data/phase1SamplePlayers';
import type { MilestoneEdition, SkaterPlayer } from '../../engine';
import { getDictionary } from '../../i18n';
import { useGameStore } from '../../store/useGameStore';
import { usePreferencesStore } from '../../store/usePreferencesStore';
import { ClubCrest } from '../brand/ClubCrest';
import { AttributeCardProposals } from '../cards/AttributeCardProposals';
import { CareerCardProposals } from '../cards/CareerCardProposals';
import { PlayerCard } from '../cards/PlayerCard';

export function AlbumWorldPage() {
  const {
    albumTab,
    players,
    clubs,
    updateClubMeta,
    importWorldClubs,
    setPlayerTrainingFocus,
    showToast,
  } = useGameStore();
  const { language, cardArtMode, selectedClubId, setSelectedClubId } = usePreferencesStore();
  const dict = getDictionary(language);
  const isCs = language === 'cs';

  const [msFilter, setMsFilter] = useState<'ALL' | MilestoneEdition>('ALL');
  const [cardLabTab, setCardLabTab] = useState<'gallery' | 'attr-proposals' | 'career'>('gallery');
  const [flipMap, setFlipMap] = useState<Record<string, boolean>>({});
  const [editClubId, setEditClubId] = useState(clubs[0].id);

  if (albumTab === 'cardlab') {
    const sampleSkater = (players.find((p) => p.position !== 'G') ?? players[0]) as SkaterPlayer;
    return (
      <div className="p-3 max-w-[1760px] mx-auto space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="seg-group">
            <button
              type="button"
              data-testid="cardlab-tab-gallery"
              onClick={() => setCardLabTab('gallery')}
              className={`seg-btn ${cardLabTab === 'gallery' ? 'is-active' : ''}`}
            >
              {isCs ? 'Galerie karet (6 edic)' : 'Card Gallery'}
            </button>
            <button
              type="button"
              data-testid="cardlab-tab-attr"
              onClick={() => setCardLabTab('attr-proposals')}
              className={`seg-btn ${cardLabTab === 'attr-proposals' ? 'is-active' : ''}`}
            >
              {isCs ? 'Atributové návrhy (5)' : 'Attribute Styles (5)'}
            </button>
            <button
              type="button"
              data-testid="cardlab-tab-career"
              onClick={() => setCardLabTab('career')}
              className={`seg-btn ${cardLabTab === 'career' ? 'is-active' : ''}`}
            >
              {isCs ? 'Kariérní karty (5)' : 'Career Cards (5)'}
            </button>
          </div>
          {cardLabTab === 'gallery' ? (
            <button
              type="button"
              className="btn-flat"
              onClick={() => {
                const next = !Object.values(flipMap).some(Boolean);
                const updated: Record<string, boolean> = {};
                for (const e of INITIAL_SHOWCASE_PLAYERS) updated[e.player.id] = next;
                setFlipMap(updated);
              }}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{dict.ui.flipAllCards}</span>
            </button>
          ) : null}
        </div>

        {cardLabTab === 'gallery' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {INITIAL_SHOWCASE_PLAYERS.map((entry) => (
              <div key={entry.player.id} className="fm-panel p-4 flex flex-col items-center">
                <PlayerCard
                  player={entry.player}
                  clubName={isCs ? entry.clubNameCs : entry.clubNameEn}
                  primaryColor={entry.accentPrimary}
                  secondaryColor={entry.accentSecondary}
                  language={language}
                  artMode={cardArtMode}
                  flipped={Boolean(flipMap[entry.player.id])}
                  onFlipChange={(next) => setFlipMap((prev) => ({ ...prev, [entry.player.id]: next }))}
                  onTrainingFocusChange={setPlayerTrainingFocus}
                  className="h-[404px] max-w-[292px]"
                />
              </div>
            ))}
          </div>
        ) : cardLabTab === 'attr-proposals' ? (
          <div className="rounded-lg bg-[#f4f6f9] p-4 text-[#0f172a]">
            <AttributeCardProposals
              samplePlayer={sampleSkater}
              clubs={PREVIEW_CLUBS}
              selectedClubId={selectedClubId}
              onSelectClub={setSelectedClubId}
              language={language}
              artMode={cardArtMode}
            />
          </div>
        ) : (
          <div className="rounded-lg bg-[#f4f6f9] p-4 text-[#0f172a]">
            <CareerCardProposals language={language} />
          </div>
        )}
      </div>
    );
  }

  if (albumTab === 'editor') {
    const club = clubs.find((c) => c.id === editClubId) ?? clubs[0];

    const handleExport = () => {
      const blob = new Blob([JSON.stringify({ clubs }, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'hockey-manager-world.json';
      a.click();
      URL.revokeObjectURL(url);
      showToast(isCs ? 'Svět exportován do hockey-manager-world.json.' : 'World exported.');
    };

    const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (Array.isArray(parsed.clubs) && parsed.clubs.length > 0) {
            importWorldClubs(parsed.clubs);
          } else {
            showToast(isCs ? 'Neplatná struktura JSON souboru.' : 'Invalid JSON format.');
          }
        } catch {
          showToast(isCs ? 'Chyba při čtení JSON souboru.' : 'Failed to parse JSON.');
        }
      };
      reader.readAsText(file);
    };

    return (
      <div className="p-3 max-w-[1760px] mx-auto grid grid-cols-1 lg:grid-cols-[320px_minmax(0,1fr)] gap-3 items-start">
        <div className="fm-panel overflow-hidden">
          <div className="fm-panel-header">
            <span className="fm-panel-title">{isCs ? 'Kluby světa' : 'World Clubs'}</span>
            <span className="font-mono-num text-[10px] text-[#7d8797]">{clubs.length}</span>
          </div>
          <div>
            {clubs.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setEditClubId(c.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 border-b border-white/5 text-xs cursor-pointer ${
                  c.id === editClubId ? 'bg-white/10 text-white font-semibold' : 'text-[#b7bfcd] hover:bg-white/5'
                }`}
              >
                <ClubCrest clubId={c.id} size={20} />
                <span className="truncate">{c.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="fm-panel p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
            <div className="flex items-center gap-3">
              <ClubCrest clubId={club.id} size={36} />
              <div>
                <h2 className="font-fm-display text-2xl font-bold text-white leading-none m-0">{club.name}</h2>
                <div className="text-[11px] text-[#7d8797] font-mono-num">{club.tier} · {club.id}</div>
              </div>
            </div>
            <div className="flex gap-2">
              <button type="button" className="btn-flat" onClick={handleExport}>
                <Download className="w-3.5 h-3.5" /> Export JSON
              </button>
              <label className="btn-flat cursor-pointer">
                <Upload className="w-3.5 h-3.5" /> Import JSON
                <input type="file" accept=".json" className="hidden" onChange={handleImport} />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10.5px] text-[#7d8797] mb-1">{isCs ? 'Název klubu' : 'Club Name'}</label>
              <input
                value={club.name}
                onChange={(e) => updateClubMeta(club.id, { name: e.target.value })}
                className="w-full h-8 px-2.5 rounded bg-[#0e1116] border border-white/10 text-white text-xs"
              />
            </div>
            <div>
              <label className="block text-[10.5px] text-[#7d8797] mb-1">{isCs ? 'Kód (3 znaky)' : 'Code'}</label>
              <input
                maxLength={3}
                value={club.code}
                onChange={(e) => updateClubMeta(club.id, { code: e.target.value.toUpperCase() })}
                className="w-full h-8 px-2.5 rounded bg-[#0e1116] border border-white/10 text-white font-mono-num text-xs"
              />
            </div>
            <div>
              <label className="block text-[10.5px] text-[#7d8797] mb-1">{isCs ? 'Název arény' : 'Arena Name'}</label>
              <input
                value={club.arena}
                onChange={(e) => updateClubMeta(club.id, { arena: e.target.value })}
                className="w-full h-8 px-2.5 rounded bg-[#0e1116] border border-white/10 text-white text-xs"
              />
            </div>
            <div className="flex gap-3">
              <div className="flex-1">
                <label className="block text-[10.5px] text-[#7d8797] mb-1">{isCs ? 'Primární barva' : 'Primary'}</label>
                <input
                  type="color"
                  value={club.primaryColor}
                  onChange={(e) => updateClubMeta(club.id, { primaryColor: e.target.value })}
                  className="w-full h-8 rounded bg-[#0e1116] border border-white/10 cursor-pointer"
                />
              </div>
              <div className="flex-1">
                <label className="block text-[10.5px] text-[#7d8797] mb-1">{isCs ? 'Sekundární barva' : 'Secondary'}</label>
                <input
                  type="color"
                  value={club.secondaryColor}
                  onChange={(e) => updateClubMeta(club.id, { secondaryColor: e.target.value })}
                  className="w-full h-8 rounded bg-[#0e1116] border border-white/10 cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Default: Coach Album with Milestone Filter + Evolution Timeline
  const albumPlayers = players.filter((p) => {
    if (msFilter === 'ALL') return p.milestoneEditions.length > 0;
    return p.milestoneEditions.includes(msFilter);
  });

  return (
    <div className="p-3 max-w-[1760px] mx-auto space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="seg-group">
          {(
            [
              ['ALL', isCs ? 'Všechny milníky' : 'All'],
              ['JUNIOR_CHAMPION', isCs ? 'Šampion U20' : 'Jr Champion'],
              ['CALL_UP_GRADUATE', isCs ? 'Debut v lize' : 'Graduate'],
              ['PLAYOFF_HERO', 'Playoff Hero'],
              ['NATIONAL_CREST', 'National Crest'],
            ] as const
          ).map(([k, lbl]) => (
            <button
              key={k}
              type="button"
              onClick={() => setMsFilter(k)}
              className={`seg-btn ${msFilter === k ? 'is-active' : ''}`}
            >
              {lbl}
            </button>
          ))}
        </div>
        <span className="text-[11px] text-[#7d8797] font-mono-num">
          {albumPlayers.length} {isCs ? 'pamětních karet' : 'milestone cards'}
        </span>
      </div>

      {/* Evolution Timeline */}
      <div className="fm-panel p-4">
        <div className="fm-panel-title mb-3">
          {isCs ? 'Časová osa evoluce odchovance — Lukáš Vrána' : 'Prospect Evolution Timeline'}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[
            ['ÉRA J1 · 17 LET', '78', 'Prospect', 'Kingston Royals U20 · Vítěz základní části', 'mat-prospect'],
            ['SEZÓNA 2 · 19 LET', '83', 'Call-Up Graduate', 'První gól v Hlavní lize po povolání z farmy', 'mat-impact'],
            ['SEZÓNA 4 · 21 LET', '90', 'Playoff Hero', 'Rozhodující gól v 7. zápase finále Poháru', 'mat-hero'],
          ].map(([era, ovr, title, note, cls]) => (
            <div key={era} className={`${cls} rounded-[12px] p-4 text-[#0f172a]`}>
              <div className="font-mono-num text-[10px] font-bold text-[#475569]">{era}</div>
              <div className="font-display text-4xl font-bold leading-none my-2">
                {ovr} <span className="text-sm font-semibold text-[#64748b]">OVR</span>
              </div>
              <div className="font-bold text-sm">{title}</div>
              <div className="text-[11px] text-[#475569] mt-0.5">{note}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {albumPlayers.map((pl) => (
          <div key={pl.id} className="fm-panel p-3.5 flex flex-col items-center">
            <PlayerCard
              player={pl}
              clubName={clubs.find((c) => c.id === pl.playingTeamId)?.name ?? 'Club'}
              language={language}
              artMode={cardArtMode}
              className="h-[360px] max-w-[260px]"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
