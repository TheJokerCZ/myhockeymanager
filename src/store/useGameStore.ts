import { create } from 'zustand';
import type { LeagueTier, NationCode, Player, TrainingFocus } from '../engine';
import {
  INITIAL_CLUBS,
  INITIAL_FIXTURES,
  INITIAL_INBOX_MESSAGES,
  INITIAL_WORLD_PLAYERS,
} from '../data/fm27WorldData';
import type { ClubMeta, FixtureItem, InboxMessage } from '../data/fm27WorldData';

export type AppScreen =
  | 'menu'
  | 'portal'
  | 'squad'
  | 'tactics'
  | 'training'
  | 'scouting'
  | 'club'
  | 'album'
  | 'match';

export type PortalTab = 'overview' | 'inbox' | 'calendar' | 'league';
export type SquadTab = 'roster' | 'profile' | 'depth';
export type PlayerSubTab = 'attributes' | 'per60' | 'card' | 'compare';
export type TacticsTab = '5v5' | 'pp' | 'pk' | 'ot';
export type TrainingTab = 'team' | 'individual';
export type ScoutingTab = 'scouting' | 'trades' | 'draft';
export type ClubTab = 'finances' | 'facilities' | 'trophies';
export type AlbumTab = 'album' | 'cardlab' | 'editor';
export type MatchTab = 'live' | 'intermission' | 'postmatch';

export type WeeklyPlanMode = 'intense' | 'balanced' | 'recovery' | 'special';

export interface LineupState {
  forwards: string[][]; // 4 lines x 3 playerIds
  defense: string[][]; // 3 pairs x 2 playerIds
  goalies: string[]; // [starter, backup]
  pp1: string[]; // 5 playerIds [Point, LW, Bumper, RW, Net]
  pp2: string[]; // 5 playerIds
  pk1: string[]; // 4 playerIds [F1, F2, D1, D2]
  pk2: string[]; // 4 playerIds
  ot1: string[]; // 3 playerIds [F1, F2, D1]
  ot2: string[]; // 3 playerIds
  shootout: string[]; // 5 shooterIds
  captain: string;
  assistants: [string, string];
}

const DEFAULT_LINEUP: LineupState = {
  forwards: [
    ['p-dvorak-18', 'p-mcdairmid-97', 'p-lindholm-88'],
    ['p-hallen-09', 'p-karlsson-71', 'p-kral-98'],
    ['p-crouse-67', 'p-benes-14', 'p-tuchner-89'],
    ['p-pezzet-22', 'p-kriz-64', 'p-reaver-75'],
  ],
  defense: [
    ['p-lindqvist-s2', 'p-holm-07'],
    ['p-nurser-24', 'p-noren-06'],
    ['p-kulka-12', 'p-keller-05'],
  ],
  goalies: ['p-dostal-nat', 'p-parker-30'],
  pp1: ['p-lindqvist-s2', 'p-dvorak-18', 'p-mcdairmid-97', 'p-kral-98', 'p-lindholm-88'],
  pp2: ['p-nurser-24', 'p-hallen-09', 'p-karlsson-71', 'p-vrana-hero', 'p-crouse-67'],
  pk1: ['p-benes-14', 'p-tuchner-89', 'p-holm-07', 'p-kulka-12'],
  pk2: ['p-karlsson-71', 'p-crouse-67', 'p-nurser-24', 'p-noren-06'],
  ot1: ['p-mcdairmid-97', 'p-dvorak-18', 'p-lindqvist-s2'],
  ot2: ['p-karlsson-71', 'p-kral-98', 'p-nurser-24'],
  shootout: ['p-mcdairmid-97', 'p-dvorak-18', 'p-kral-98', 'p-hallen-09', 'p-lindqvist-s2'],
  captain: 'p-mcdairmid-97',
  assistants: ['p-holm-07', 'p-dvorak-18'],
};

export interface CoachProfile {
  name: string;
  nationality: NationCode;
  style: 'youth' | 'tactics' | 'motivator';
}

export interface FacilityLevels {
  arena: number;
  training: number;
  scouting: number;
}

export interface GameState {
  screen: AppScreen;
  portalTab: PortalTab;
  squadTab: SquadTab;
  playerSubTab: PlayerSubTab;
  tacticsTab: TacticsTab;
  trainingTab: TrainingTab;
  scoutingTab: ScoutingTab;
  clubTab: ClubTab;
  albumTab: AlbumTab;
  matchTab: MatchTab;

  history: AppScreen[];
  historyIdx: number;

  activeClubId: string;
  clubs: ClubMeta[];
  players: Player[];
  inbox: InboxMessage[];
  fixtures: FixtureItem[];
  selectedPlayerId: string;
  comparePlayerId: string;
  dayOffset: number;
  coach: CoachProfile;
  weeklyPlan: WeeklyPlanMode[];
  lineup: LineupState;
  facilities: FacilityLevels;
  clubBalanceUsd: number;
  searchOpen: boolean;
  toastMessage: string | null;

  navigate: (screen: AppScreen, sub?: Partial<Pick<GameState, 'portalTab' | 'squadTab' | 'playerSubTab' | 'tacticsTab' | 'trainingTab' | 'scoutingTab' | 'clubTab' | 'albumTab' | 'matchTab' | 'selectedPlayerId'>>) => void;
  goBack: () => void;
  goForward: () => void;
  setActiveClubId: (clubId: string) => void;
  setPortalTab: (tab: PortalTab) => void;
  setSquadTab: (tab: SquadTab) => void;
  setPlayerSubTab: (tab: PlayerSubTab) => void;
  setTacticsTab: (tab: TacticsTab) => void;
  setTrainingTab: (tab: TrainingTab) => void;
  setScoutingTab: (tab: ScoutingTab) => void;
  setClubTab: (tab: ClubTab) => void;
  setAlbumTab: (tab: AlbumTab) => void;
  setMatchTab: (tab: MatchTab) => void;

  selectPlayer: (playerId: string, openProfile?: boolean) => void;
  setComparePlayerId: (playerId: string) => void;
  setPlayerTrainingFocus: (playerId: string, focus: TrainingFocus) => void;
  praiseOrCriticizePlayer: (playerId: string, deltaMorale: number) => void;
  movePlayerTier: (playerId: string, targetTier: LeagueTier) => void;
  revealPlayerScouting: (playerId: string) => void;
  signOrDraftPlayer: (playerId: string) => void;
  executeTrade: (offeredIds: string[], targetId: string) => void;
  markMessageRead: (id: string) => void;
  advanceDays: (days: number) => void;
  setWeeklyPlan: (weekIdx: number, mode: WeeklyPlanMode) => void;
  swap5v5Slots: (group: 'forwards' | 'defense', liA: number, siA: number, liB: number, siB: number) => void;
  swapUnitSlot: (unit: 'pp1' | 'pp2' | 'pk1' | 'pk2' | 'ot1' | 'ot2' | 'shootout', idxA: number, idxB: number) => void;
  setCaptain: (playerId: string) => void;
  resetOptimalLineup: () => void;
  upgradeFacility: (kind: keyof FacilityLevels) => void;
  updateClubMeta: (clubId: string, patch: Partial<Pick<ClubMeta, 'name' | 'code' | 'arena' | 'primaryColor' | 'secondaryColor'>>) => void;
  importWorldClubs: (clubs: ClubMeta[]) => void;
  startNewCareer: (coach: CoachProfile, clubId: string) => void;
  setSearchOpen: (open: boolean) => void;
  showToast: (msg: string | null) => void;
}

export const useGameStore = create<GameState>((set, get) => ({
  screen: 'menu',
  portalTab: 'overview',
  squadTab: 'profile',
  playerSubTab: 'attributes',
  tacticsTab: '5v5',
  trainingTab: 'team',
  scoutingTab: 'scouting',
  clubTab: 'finances',
  albumTab: 'album',
  matchTab: 'live',

  history: ['menu'],
  historyIdx: 0,

  activeClubId: 'oilmen',
  clubs: INITIAL_CLUBS,
  players: INITIAL_WORLD_PLAYERS,
  inbox: INITIAL_INBOX_MESSAGES,
  fixtures: INITIAL_FIXTURES,
  selectedPlayerId: 'p-mcdairmid-97',
  comparePlayerId: 'p-lindqvist-s2',
  dayOffset: 0,
  coach: { name: 'Jakub Trenér', nationality: 'CZE', style: 'youth' },
  weeklyPlan: ['balanced', 'intense', 'recovery', 'special'],
  lineup: structuredClone(DEFAULT_LINEUP),
  facilities: { arena: 4, training: 3, scouting: 3 },
  clubBalanceUsd: 42_850_000,
  searchOpen: false,
  toastMessage: null,

  navigate: (screen, sub) => {
    const state = get();
    const nextHistory =
      state.history[state.historyIdx] === screen
        ? state.history
        : [...state.history.slice(0, state.historyIdx + 1), screen];
    set({
      screen,
      ...(sub ?? {}),
      history: nextHistory,
      historyIdx: nextHistory.length - 1,
    });
  },

  goBack: () => {
    const { historyIdx, history } = get();
    if (historyIdx > 0) {
      set({ historyIdx: historyIdx - 1, screen: history[historyIdx - 1] });
    }
  },

  goForward: () => {
    const { historyIdx, history } = get();
    if (historyIdx < history.length - 1) {
      set({ historyIdx: historyIdx + 1, screen: history[historyIdx + 1] });
    }
  },

  setActiveClubId: (activeClubId) => set({ activeClubId }),
  setPortalTab: (portalTab) => set({ portalTab }),
  setSquadTab: (squadTab) => set({ squadTab }),
  setPlayerSubTab: (playerSubTab) => set({ playerSubTab }),
  setTacticsTab: (tacticsTab) => set({ tacticsTab }),
  setTrainingTab: (trainingTab) => set({ trainingTab }),
  setScoutingTab: (scoutingTab) => set({ scoutingTab }),
  setClubTab: (clubTab) => set({ clubTab }),
  setAlbumTab: (albumTab) => set({ albumTab }),
  setMatchTab: (matchTab) => set({ matchTab }),

  selectPlayer: (playerId, openProfile = false) =>
    set((s) => ({
      selectedPlayerId: playerId,
      ...(openProfile ? { screen: 'squad', squadTab: 'profile', playerSubTab: s.playerSubTab } : {}),
    })),

  setComparePlayerId: (comparePlayerId) => set({ comparePlayerId }),

  setPlayerTrainingFocus: (playerId, trainingFocus) =>
    set((s) => ({
      players: s.players.map((p) => (p.id === playerId ? { ...p, trainingFocus } : p)),
      toastMessage: 'Individuální tréninkové zaměření uloženo.',
    })),

  praiseOrCriticizePlayer: (playerId, deltaMorale) =>
    set((s) => ({
      players: s.players.map((p) =>
        p.id === playerId ? { ...p, morale: Math.max(40, Math.min(100, p.morale + deltaMorale)) } : p,
      ),
      toastMessage:
        deltaMorale > 0
          ? 'Hráč reagoval pozitivně na pochvalu (+morálka).'
          : 'Hráč přijal výtku k tréninkovému přístupu.',
    })),

  movePlayerTier: (playerId, targetTier) =>
    set((s) => ({
      players: s.players.map((p) =>
        p.id === playerId
          ? {
              ...p,
              leagueTier: targetTier,
              playingTeamId:
                targetTier === 'PRO' ? 'oilmen' : targetTier === 'FARM' ? 'bears' : 'royals',
            }
          : p,
      ),
      toastMessage: `Hráč přesunut do úrovně ${targetTier}.`,
    })),

  revealPlayerScouting: (playerId) =>
    set((s) => ({
      players: s.players.map((p) =>
        p.id === playerId
          ? {
              ...p,
              scouting: {
                isFullyScouted: true,
                potentialCeilingRange: [p.potentialCeiling - 1, Math.min(99, p.potentialCeiling + 1)],
              },
            }
          : p,
      ),
      toastMessage: 'Skauting dokončen na 100 % — všechny atributy odkryty.',
    })),

  signOrDraftPlayer: (playerId) =>
    set((s) => {
      const target = s.players.find((p) => p.id === playerId);
      if (!target) return s;
      const destTeam = s.activeClubId === 'cze' ? 'oilmen' : s.activeClubId;
      const destTier: LeagueTier =
        destTeam === 'royals' ? 'JUNIOR' : destTeam === 'bears' ? 'FARM' : 'PRO';
      return {
        players: s.players.map((p) =>
          p.id === playerId
            ? {
                ...p,
                playingTeamId: destTeam,
                proRightsTeamId: destTeam === 'royals' ? null : 'oilmen',
                leagueTier: destTier,
                scouting: {
                  isFullyScouted: true,
                  potentialCeilingRange: [p.potentialCeiling - 1, Math.min(99, p.potentialCeiling + 1)],
                },
                contract: {
                  type: destTier === 'JUNIOR' ? 'JUNIOR' : 'TWO_WAY',
                  salaryUsd: destTier === 'JUNIOR' ? 0 : Math.max(925_000, p.contract.salaryUsd),
                  yearsRemaining: Math.max(2, p.contract.yearsRemaining),
                },
              }
            : p,
        ),
        toastMessage: `${target.firstName} ${target.lastName} podepsal a připojil se k týmu.`,
      };
    }),

  executeTrade: (offeredIds, targetId) =>
    set((s) => {
      const target = s.players.find((p) => p.id === targetId);
      if (!target || offeredIds.length === 0) return s;
      const rivalTeamId = target.playingTeamId;
      const userTeamId = s.activeClubId === 'cze' ? 'oilmen' : s.activeClubId;
      return {
        players: s.players.map((p) => {
          if (offeredIds.includes(p.id)) return { ...p, playingTeamId: rivalTeamId, proRightsTeamId: rivalTeamId };
          if (p.id === targetId) return { ...p, playingTeamId: userTeamId, proRightsTeamId: userTeamId };
          return p;
        }),
        toastMessage: `Výměna potvrzena: získáváš ${target.firstName} ${target.lastName}.`,
      };
    }),

  markMessageRead: (id) =>
    set((s) => ({
      inbox: s.inbox.map((m) => (m.id === id ? { ...m, unread: false } : m)),
    })),

  advanceDays: (days) =>
    set((s) => {
      const nextDay = s.dayOffset + days;
      const newMsg: InboxMessage = {
        id: `msg-adv-${nextDay}`,
        category: 'squad',
        title: `Simulace posunuta o +${days} ${days === 1 ? 'den' : days < 5 ? 'dny' : 'dní'}`,
        sender: 'Asistent trenéra',
        dateLabel: `Den +${nextDay}`,
        preview: 'Tým absolvoval naplánované tréninkové jednotky a regeneraci.',
        body: `Za uplynulých ${days} dní hráči pokračovali v nastaveném týdenním režimu. Mladí hráči zaznamenali drobný posun kondice i taktické souhry.`,
        unread: true,
        actionType: 'tactics',
        actionLabel: 'Zkontrolovat formace',
      };
      return {
        dayOffset: nextDay,
        inbox: [newMsg, ...s.inbox],
        players: s.players.map((p) => ({
          ...p,
          stamina: Math.min(100, Math.max(78, p.stamina + (s.weeklyPlan[0] === 'recovery' ? 4 : -1))),
        })),
        toastMessage: `Posunuto o ${days} ${days === 1 ? 'den' : 'dní'} (Den +${nextDay}).`,
      };
    }),

  setWeeklyPlan: (weekIdx, mode) =>
    set((s) => {
      const copy = [...s.weeklyPlan];
      copy[weekIdx] = mode;
      return { weeklyPlan: copy, toastMessage: `Plán týdne ${weekIdx + 1} změněn.` };
    }),

  swap5v5Slots: (group, liA, siA, liB, siB) =>
    set((s) => {
      const next = structuredClone(s.lineup);
      const tmp = next[group][liA][siA];
      next[group][liA][siA] = next[group][liB][siB];
      next[group][liB][siB] = tmp;
      return { lineup: next, toastMessage: 'Hráči prohozeni — chemie formací přepočítána.' };
    }),

  swapUnitSlot: (unit, idxA, idxB) =>
    set((s) => {
      const next = structuredClone(s.lineup);
      const arr = next[unit];
      const tmp = arr[idxA];
      arr[idxA] = arr[idxB];
      arr[idxB] = tmp;
      return { lineup: next, toastMessage: `Jednotka ${unit.toUpperCase()} upravena.` };
    }),

  setCaptain: (playerId) =>
    set((s) => ({
      lineup: { ...s.lineup, captain: playerId },
      toastMessage: 'Nový kapitán týmu (C) jmenován.',
    })),

  resetOptimalLineup: () =>
    set({
      lineup: structuredClone(DEFAULT_LINEUP),
      toastMessage: 'Optimální formace obnovena.',
    }),

  upgradeFacility: (kind) =>
    set((s) => {
      if (s.facilities[kind] >= 5) {
        return { toastMessage: 'Toto zázemí už je na maximální úrovni 5/5.' };
      }
      const cost = 4_500_000;
      if (s.clubBalanceUsd < cost) {
        return { toastMessage: 'Nedostatek provozních prostředků v rozpočtu.' };
      }
      return {
        facilities: { ...s.facilities, [kind]: s.facilities[kind] + 1 },
        clubBalanceUsd: s.clubBalanceUsd - cost,
        toastMessage: `Zázemí (${kind}) vylepšeno na úroveň ${s.facilities[kind] + 1}/5.`,
      };
    }),

  updateClubMeta: (clubId, patch) =>
    set((s) => ({
      clubs: s.clubs.map((c) => (c.id === clubId ? { ...c, ...patch } : c)),
      toastMessage: 'Údaje klubu uloženy.',
    })),

  importWorldClubs: (clubs) => set({ clubs, toastMessage: 'JSON svět úspěšně naimportován.' }),

  startNewCareer: (coach, clubId) =>
    set({
      coach,
      activeClubId: clubId,
      screen: 'portal',
      portalTab: 'overview',
      history: ['menu', 'portal'],
      historyIdx: 1,
      toastMessage: `Nová kariéra zahájena jako ${coach.name}.`,
    }),

  setSearchOpen: (searchOpen) => set({ searchOpen }),
  showToast: (toastMessage) => set({ toastMessage }),
}));
