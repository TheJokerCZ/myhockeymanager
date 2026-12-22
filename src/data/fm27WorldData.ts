import { generatePlayerAppearance } from '../engine';
import type {
  DefenseRole,
  ForwardRole,
  GoalieAttributes,
  GoalieRole,
  LeagueTier,
  NationCode,
  Player,
  PlayerRole,
  SkaterAttributes,
  SkaterPosition,
  TrainingFocus,
} from '../engine';
import { INITIAL_SHOWCASE_PLAYERS } from './phase1SamplePlayers';

export interface ClubMeta {
  id: string;
  code: string;
  name: string;
  shortName: string;
  tier: LeagueTier;
  tierLabelCs: string;
  tierLabelEn: string;
  primaryColor: string;
  secondaryColor: string;
  washRgb: string;
  arena: string;
  capacity: number;
  capLimitUsd: number;
  recordLabel: string;
  dateLabel: string;
  nextOpponentId: string;
  nextMatchShortCs: string;
  nextMatchShortEn: string;
  saveNoteCs: string;
}

export const INITIAL_CLUBS: ClubMeta[] = [
  {
    id: 'oilmen',
    code: 'EDM',
    name: 'Edmonton Oilmen',
    shortName: 'Oilmen',
    tier: 'PRO',
    tierLabelCs: 'Hlavní liga · Západní divize',
    tierLabelEn: 'Pro League · Western Division',
    primaryColor: '#E05A2B',
    secondaryColor: '#173860',
    washRgb: '224, 90, 43',
    arena: 'Northern Ice Place',
    capacity: 18347,
    capLimitUsd: 88_000_000,
    recordLabel: '18–7–3 · 39 bodů',
    dateLabel: 'STŘ 6. 12. 2028',
    nextOpponentId: 'grizzlies',
    nextMatchShortCs: 'vs BOS · Dnes 19:30',
    nextMatchShortEn: 'vs BOS · Today 19:30',
    saveNoteCs: 'Edmonton Oilmen — Dynastie v Západní konferenci',
  },
  {
    id: 'royals',
    code: 'KIN',
    name: 'Kingston Royals U20',
    shortName: 'Royals',
    tier: 'JUNIOR',
    tierLabelCs: 'Juniorská liga · Rok J1 · Profi svět zmrazen',
    tierLabelEn: 'Junior League · Year J1 · Pro world frozen',
    primaryColor: '#2563EB',
    secondaryColor: '#CBD5E1',
    washRgb: '37, 99, 235',
    arena: 'Limestone Arena',
    capacity: 5800,
    capLimitUsd: 0,
    recordLabel: '14–4–2 · 30 bodů',
    dateLabel: 'SO 14. 11. J1',
    nextOpponentId: 'halifax',
    nextMatchShortCs: 'vs HFX · Za 2 dny',
    nextMatchShortEn: 'vs HFX · In 2 days',
    saveNoteCs: 'Kingston Royals — Cesta z mládeže do profi světa',
  },
  {
    id: 'bears',
    code: 'PRV',
    name: 'Providence Bears',
    shortName: 'Bears',
    tier: 'FARM',
    tierLabelCs: 'Farmářská liga · Profi sezóna 1',
    tierLabelEn: 'Farm League · Pro Season 1',
    primaryColor: '#D97706',
    secondaryColor: '#1F2937',
    washRgb: '217, 119, 6',
    arena: 'Harbor Pavilion',
    capacity: 11200,
    capLimitUsd: 0,
    recordLabel: '24–11–4 · 52 bodů',
    dateLabel: 'PÁ 22. 1. S1',
    nextOpponentId: 'syracuse',
    nextMatchShortCs: 'at SYR · Za 1 den',
    nextMatchShortEn: 'at SYR · Tomorrow',
    saveNoteCs: 'Providence Bears — Rozvoj prospektů pro A-tým',
  },
  {
    id: 'grizzlies',
    code: 'BOS',
    name: 'Boston Grizzlies',
    shortName: 'Grizzlies',
    tier: 'PRO',
    tierLabelCs: 'Hlavní liga · Atlantická divize',
    tierLabelEn: 'Pro League · Atlantic Division',
    primaryColor: '#D99B26',
    secondaryColor: '#0F1F1A',
    washRgb: '217, 155, 38',
    arena: 'Foundry Garden',
    capacity: 17850,
    capLimitUsd: 88_000_000,
    recordLabel: '14–9–4 · 32 bodů',
    dateLabel: 'STŘ 6. 12. 2028',
    nextOpponentId: 'oilmen',
    nextMatchShortCs: 'at EDM · Dnes 19:30',
    nextMatchShortEn: 'at EDM · Today 19:30',
    saveNoteCs: 'Boston Grizzlies — Tvrdý hokej Východní konference',
  },
  {
    id: 'demons',
    code: 'NJD',
    name: 'New Jersey Demons',
    shortName: 'Demons',
    tier: 'PRO',
    tierLabelCs: 'Hlavní liga · Metropolitní divize',
    tierLabelEn: 'Pro League · Metropolitan Division',
    primaryColor: '#DC2626',
    secondaryColor: '#181014',
    washRgb: '220, 38, 38',
    arena: 'Ironworks Center',
    capacity: 16514,
    capLimitUsd: 88_000_000,
    recordLabel: '12–11–5 · 29 bodů',
    dateLabel: 'STŘ 6. 12. 2028',
    nextOpponentId: 'towers',
    nextMatchShortCs: 'vs TOR · Za 1 den',
    nextMatchShortEn: 'vs TOR · Tomorrow',
    saveNoteCs: 'New Jersey Demons — Rychlý přechod do útoku',
  },
  {
    id: 'voyagers',
    code: 'VAN',
    name: 'Vancouver Voyagers',
    shortName: 'Voyagers',
    tier: 'PRO',
    tierLabelCs: 'Hlavní liga · Západní divize',
    tierLabelEn: 'Pro League · Western Division',
    primaryColor: '#14B8A6',
    secondaryColor: '#0B2229',
    washRgb: '20, 184, 166',
    arena: 'Pacific Dome',
    capacity: 18910,
    capLimitUsd: 88_000_000,
    recordLabel: '18–5–5 · 41 bodů',
    dateLabel: 'STŘ 6. 12. 2028',
    nextOpponentId: 'mariners',
    nextMatchShortCs: 'vs SEA · Dnes',
    nextMatchShortEn: 'vs SEA · Today',
    saveNoteCs: 'Vancouver Voyagers — Lídr Pacifiku',
  },
  {
    id: 'flamesmen',
    code: 'CGY',
    name: 'Calgary Flamesmen',
    shortName: 'Flamesmen',
    tier: 'PRO',
    tierLabelCs: 'Hlavní liga · Západní divize',
    tierLabelEn: 'Pro League · Western Division',
    primaryColor: '#F59E0B',
    secondaryColor: '#2A0F12',
    washRgb: '245, 158, 11',
    arena: 'Prairie Coliseum',
    capacity: 19289,
    capLimitUsd: 88_000_000,
    recordLabel: '16–7–5 · 37 bodů',
    dateLabel: 'STŘ 6. 12. 2028',
    nextOpponentId: 'oilmen',
    nextMatchShortCs: 'at EDM · Za 4 dny',
    nextMatchShortEn: 'at EDM · In 4 days',
    saveNoteCs: 'Calgary Flamesmen',
  },
  {
    id: 'mariners',
    code: 'SEA',
    name: 'Seattle Mariners',
    shortName: 'Mariners',
    tier: 'PRO',
    tierLabelCs: 'Hlavní liga · Západní divize',
    tierLabelEn: 'Pro League · Western Division',
    primaryColor: '#38BDF8',
    secondaryColor: '#0D212F',
    washRgb: '56, 189, 248',
    arena: 'Sound Arena',
    capacity: 17151,
    capLimitUsd: 88_000_000,
    recordLabel: '14–9–4 · 32 bodů',
    dateLabel: 'STŘ 6. 12. 2028',
    nextOpponentId: 'voyagers',
    nextMatchShortCs: 'at VAN · Dnes',
    nextMatchShortEn: 'at VAN · Today',
    saveNoteCs: 'Seattle Mariners',
  },
  {
    id: 'towers',
    code: 'TOR',
    name: 'Toronto Towers',
    shortName: 'Towers',
    tier: 'PRO',
    tierLabelCs: 'Hlavní liga · Atlantická divize',
    tierLabelEn: 'Pro League · Atlantic Division',
    primaryColor: '#3B82F6',
    secondaryColor: '#0F2142',
    washRgb: '59, 130, 246',
    arena: 'Lakefront Arena',
    capacity: 18800,
    capLimitUsd: 88_000_000,
    recordLabel: '13–10–5 · 31 bodů',
    dateLabel: 'STŘ 6. 12. 2028',
    nextOpponentId: 'demons',
    nextMatchShortCs: 'at NJD · Za 1 den',
    nextMatchShortEn: 'at NJD · Tomorrow',
    saveNoteCs: 'Toronto Towers',
  },
  {
    id: 'cze',
    code: 'CZE',
    name: 'Česká republika',
    shortName: 'Česko',
    tier: 'INTERNATIONAL',
    tierLabelCs: 'Světový šampionát · Po klubovém play-off',
    tierLabelEn: 'World Championship · Post-club playoffs',
    primaryColor: '#1D6FE8',
    secondaryColor: '#DC2626',
    washRgb: '29, 111, 232',
    arena: 'Prague Arena',
    capacity: 17383,
    capLimitUsd: 0,
    recordLabel: '6–1–0 · 18 bodů',
    dateLabel: 'NE 18. 5. 2029',
    nextOpponentId: 'voyagers',
    nextMatchShortCs: 'vs SWE · Čtvrtfinále',
    nextMatchShortEn: 'vs SWE · Quarterfinal',
    saveNoteCs: 'Česká reprezentace — Medailový útok na MS',
  },
];

export const ROLE_KEY_ATTRIBUTES: Record<PlayerRole, { key: string[]; pref: string[] }> = {
  PLM: {
    key: ['passing', 'puckControl', 'offensiveAwareness', 'poise', 'faceoffs'],
    pref: ['speed', 'agility', 'deking', 'accuracy', 'workRate'],
  },
  SNP: {
    key: ['wristShot', 'accuracy', 'finishing', 'offensiveAwareness'],
    pref: ['acceleration', 'puckControl', 'poise', 'slapShot'],
  },
  PWF: {
    key: ['strength', 'bodyChecking', 'finishing', 'balance'],
    pref: ['wristShot', 'workRate', 'stamina', 'durability'],
  },
  TWF: {
    key: ['defensivePositioning', 'stickChecking', 'workRate', 'faceoffs'],
    pref: ['passing', 'pkAwareness', 'stamina', 'poise'],
  },
  GRN: {
    key: ['bodyChecking', 'pkAwareness', 'shotBlocking', 'workRate'],
    pref: ['strength', 'stamina', 'stickChecking', 'discipline'],
  },
  OFD: {
    key: ['speed', 'agility', 'passing', 'offensiveAwareness', 'slapShot'],
    pref: ['puckControl', 'acceleration', 'poise', 'deking'],
  },
  TWD: {
    key: ['defensivePositioning', 'passing', 'stickChecking', 'stamina'],
    pref: ['speed', 'shotBlocking', 'poise', 'strength'],
  },
  DFD: {
    key: ['shotBlocking', 'defensivePositioning', 'strength', 'stickChecking'],
    pref: ['pkAwareness', 'bodyChecking', 'balance', 'durability'],
  },
  HYB: {
    key: ['angles', 'glove', 'lateralMovement', 'poise'],
    pref: ['lowCoverage', 'reboundAbsorb', 'consistency', 'recovery'],
  },
  BTF: {
    key: ['lowCoverage', 'creaseDepth', 'reboundAbsorb', 'freezePuck'],
    pref: ['angles', 'slotControl', 'balance', 'secondSave'],
  },
  ATH: {
    key: ['glove', 'blocker', 'deflectionReaction', 'recovery'],
    pref: ['lateralMovement', 'agility', 'secondSave', 'poise'],
  },
};

function makeSkater(
  id: string,
  firstName: string,
  lastName: string,
  jerseyNumber: number,
  age: number,
  nationality: NationCode,
  handedness: 'L' | 'R',
  position: SkaterPosition,
  role: ForwardRole | DefenseRole,
  leagueTier: LeagueTier,
  playingTeamId: string,
  salaryUsd: number,
  yearsRemaining: number,
  contractType: 'JUNIOR' | 'TWO_WAY' | 'ONE_WAY',
  base: number,
  overrides: Partial<SkaterAttributes>,
  potentialCeiling: number,
  isScouted = true,
  stats?: Partial<{ gp: number; g: number; a: number; pm: number; rat: number }>,
): Player {
  const attributes: SkaterAttributes = {
    speed: base,
    acceleration: base,
    agility: base - 1,
    balance: base - 2,
    wristShot: base,
    slapShot: base - 3,
    accuracy: base - 1,
    finishing: base - 1,
    passing: base,
    puckControl: base,
    deking: base - 3,
    faceoffs: position === 'C' ? base + 1 : 48,
    stickChecking: base - 4,
    shotBlocking: base - 7,
    defensivePositioning: base - 4,
    pkAwareness: base - 5,
    strength: base - 2,
    bodyChecking: base - 4,
    stamina: base,
    durability: base - 1,
    offensiveAwareness: base + 1,
    poise: base - 1,
    discipline: base - 2,
    workRate: base,
    ...overrides,
  };
  const clamp = (n: number) => Math.max(35, Math.min(99, Math.round(n)));
  (Object.keys(attributes) as (keyof SkaterAttributes)[]).forEach((k) => {
    attributes[k] = clamp(attributes[k]);
  });

  const trainingFocus: TrainingFocus =
    role === 'SNP'
      ? 'SHOOTING'
      : role === 'PLM'
        ? 'PASSING'
        : role === 'OFD'
          ? 'SKATING'
          : role === 'DFD' || role === 'GRN'
            ? 'DEFENSE'
            : role === 'PWF'
              ? 'PHYSICAL'
              : 'IQ';

  return {
    id,
    firstName,
    lastName,
    jerseyNumber,
    age,
    nationality,
    handedness,
    heightCm: 181 + (jerseyNumber % 14),
    weightKg: 80 + (jerseyNumber % 18),
    leagueTier,
    playingTeamId,
    proRightsTeamId: leagueTier === 'JUNIOR' ? null : playingTeamId === 'bears' ? 'oilmen' : playingTeamId,
    position,
    role,
    potentialCeiling,
    morale: 86 + (jerseyNumber % 10),
    stamina: 90 + (jerseyNumber % 8),
    trainingFocus,
    contract: { type: contractType, salaryUsd, yearsRemaining },
    cardSerial: `S04 · ${String(jerseyNumber).padStart(3, '0')}`,
    appearance: generatePlayerAppearance(`${id}-${firstName}-${lastName}`, { age, position, nationality }),
    milestoneEditions: [],
    scouting: {
      isFullyScouted: isScouted,
      ovrRange: isScouted ? undefined : [base - 4, base + 3],
      potentialCapsulesRange: isScouted ? undefined : [3, 5],
      potentialCeilingRange: isScouted
        ? [potentialCeiling - 1, Math.min(99, potentialCeiling + 1)]
        : [potentialCeiling - 6, Math.min(99, potentialCeiling + 4)],
    },
    currentSeasonStats: {
      seasonLabel: leagueTier === 'JUNIOR' ? 'J1' : 'S4',
      leagueTier,
      teamId: playingTeamId,
      gamesPlayed: stats?.gp ?? 28,
      goals: stats?.g ?? 8,
      assists: stats?.a ?? 11,
      plusMinus: stats?.pm ?? 5,
      pim: 8 + (jerseyNumber % 20),
      averageRating: stats?.rat ?? 7.2,
    },
    attributes,
  };
}

function makeGoalie(
  id: string,
  firstName: string,
  lastName: string,
  jerseyNumber: number,
  age: number,
  nationality: NationCode,
  role: GoalieRole,
  leagueTier: LeagueTier,
  playingTeamId: string,
  salaryUsd: number,
  yearsRemaining: number,
  contractType: 'JUNIOR' | 'TWO_WAY' | 'ONE_WAY',
  base: number,
  potentialCeiling: number,
): Player {
  const attributes: GoalieAttributes = {
    glove: base + 1,
    blocker: base - 1,
    lowCoverage: base,
    deflectionReaction: base,
    angles: base + 1,
    creaseDepth: base - 1,
    crossIceReading: base,
    screenVision: base - 2,
    reboundAbsorb: base,
    freezePuck: base - 1,
    secondSave: base,
    slotControl: base - 2,
    lateralMovement: base + 1,
    recovery: base,
    agility: base - 1,
    balance: base - 1,
    behindNet: base - 6,
    outletPassing: base - 5,
    pokeCheck: base - 4,
    stickSafety: base - 5,
    poise: base + 1,
    consistency: base,
    stamina: base - 1,
    durability: base - 1,
  };
  return {
    id,
    firstName,
    lastName,
    jerseyNumber,
    age,
    nationality,
    handedness: 'L',
    heightCm: 190,
    weightKg: 88,
    leagueTier,
    playingTeamId,
    proRightsTeamId: playingTeamId,
    position: 'G',
    role,
    potentialCeiling,
    morale: 88,
    stamina: 95,
    trainingFocus: 'GOALIE_REFLEXES',
    contract: { type: contractType, salaryUsd, yearsRemaining },
    cardSerial: `S04 · ${String(jerseyNumber).padStart(3, '0')}`,
    appearance: generatePlayerAppearance(`${id}-${firstName}-${lastName}`, { age, position: 'G', nationality }),
    milestoneEditions: [],
    scouting: {
      isFullyScouted: true,
      potentialCeilingRange: [potentialCeiling - 1, potentialCeiling + 1],
    },
    currentSeasonStats: {
      seasonLabel: 'S4',
      leagueTier,
      teamId: playingTeamId,
      gamesPlayed: 11,
      goals: 0,
      assists: 0,
      plusMinus: 0,
      pim: 0,
      savePct: 91.4,
      gaa: 2.54,
      averageRating: 7.35,
    },
    attributes,
  };
}

// Combine the 6 curated Phase-1 showcase players + full playable roster, prospects, rivals & free agents
export const INITIAL_WORLD_PLAYERS: Player[] = [
  ...INITIAL_SHOWCASE_PLAYERS.map((e) => e.player),
  // Additional Pro forwards
  makeSkater('p-dvorak-18', 'Karel', 'Dvořák', 18, 23, 'CZE', 'R', 'LW', 'SNP', 'PRO', 'oilmen', 4_600_000, 4, 'ONE_WAY', 84, { wristShot: 89, accuracy: 88, speed: 87, finishing: 88 }, 88, true, { gp: 28, g: 17, a: 14, pm: 12, rat: 7.9 }),
  makeSkater('p-lindholm-88', 'Rasmus', 'Lindholm', 89, 25, 'SWE', 'R', 'RW', 'PWF', 'PRO', 'oilmen', 5_100_000, 3, 'ONE_WAY', 83, { strength: 89, bodyChecking: 87, finishing: 86, balance: 87 }, 85, true, { gp: 28, g: 11, a: 15, pm: 9, rat: 7.5 }),
  makeSkater('p-karlsson-71', 'Lukas', 'Karlsson', 71, 24, 'SWE', 'L', 'C', 'TWF', 'PRO', 'oilmen', 3_900_000, 3, 'ONE_WAY', 81, { faceoffs: 84, defensivePositioning: 84, passing: 83, workRate: 86 }, 83, true, { gp: 28, g: 9, a: 14, pm: 7, rat: 7.4 }),
  makeSkater('p-kral-98', 'Jan', 'Král', 98, 22, 'CZE', 'R', 'RW', 'SNP', 'PRO', 'oilmen', 2_800_000, 2, 'TWO_WAY', 82, { wristShot: 87, speed: 88, deking: 86, accuracy: 86 }, 87, true, { gp: 27, g: 13, a: 12, pm: 6, rat: 7.6 }),
  makeSkater('p-hallen-09', 'Toby', 'Hallen', 9, 26, 'USA', 'L', 'LW', 'PLM', 'PRO', 'oilmen', 3_200_000, 2, 'ONE_WAY', 80, { passing: 84, puckControl: 83, offensiveAwareness: 83 }, 81, true, { gp: 28, g: 6, a: 16, pm: 4, rat: 7.2 }),
  makeSkater('p-crouse-67', 'Jack', 'Crouse', 67, 27, 'CAN', 'L', 'LW', 'GRN', 'PRO', 'oilmen', 2_100_000, 2, 'ONE_WAY', 77, { bodyChecking: 86, strength: 84, shotBlocking: 82, pkAwareness: 83 }, 78, true, { gp: 28, g: 5, a: 7, pm: 3, rat: 7.0 }),
  makeSkater('p-benes-14', 'Martin', 'Beneš', 14, 28, 'CZE', 'L', 'C', 'TWF', 'PRO', 'oilmen', 1_800_000, 1, 'ONE_WAY', 76, { faceoffs: 83, pkAwareness: 82, stickChecking: 80, workRate: 83 }, 77, true, { gp: 28, g: 4, a: 8, pm: 2, rat: 6.9 }),
  makeSkater('p-tuchner-89', 'Alex', 'Tuchner', 19, 24, 'USA', 'R', 'RW', 'GRN', 'PRO', 'oilmen', 1_900_000, 2, 'ONE_WAY', 78, { bodyChecking: 84, shotBlocking: 83, speed: 80, pkAwareness: 82 }, 80, true, { gp: 26, g: 6, a: 8, pm: 4, rat: 7.1 }),
  makeSkater('p-kriz-64', 'David', 'Kříž', 64, 29, 'CZE', 'L', 'C', 'TWF', 'PRO', 'oilmen', 1_350_000, 1, 'ONE_WAY', 74, { faceoffs: 80, defensivePositioning: 78, stamina: 79 }, 75, true, { gp: 24, g: 3, a: 5, pm: 0, rat: 6.7 }),
  makeSkater('p-pezzet-22', 'Marco', 'Pezzet', 22, 23, 'CAN', 'L', 'LW', 'GRN', 'PRO', 'oilmen', 925_000, 1, 'TWO_WAY', 72, { bodyChecking: 81, workRate: 80, durability: 82 }, 75, true, { gp: 20, g: 2, a: 4, pm: -1, rat: 6.6 }),
  makeSkater('p-reaver-75', 'Ryan', 'Reaver', 75, 25, 'USA', 'R', 'RW', 'PWF', 'PRO', 'oilmen', 950_000, 2, 'TWO_WAY', 72, { strength: 83, bodyChecking: 84 }, 74, true, { gp: 19, g: 3, a: 2, pm: 0, rat: 6.5 }),
  // Defensemen
  makeSkater('p-holm-07', 'Mattias', 'Holm', 7, 29, 'SWE', 'R', 'RD', 'DFD', 'PRO', 'oilmen', 4_800_000, 3, 'ONE_WAY', 82, { shotBlocking: 88, defensivePositioning: 87, strength: 88, stickChecking: 85, pkAwareness: 86 }, 83, true, { gp: 28, g: 3, a: 10, pm: 14, rat: 7.6 }),
  makeSkater('p-nurser-24', 'Devon', 'Nurser', 24, 27, 'CAN', 'L', 'LD', 'TWD', 'PRO', 'oilmen', 4_400_000, 2, 'ONE_WAY', 80, { bodyChecking: 85, strength: 85, speed: 83, passing: 80 }, 82, true, { gp: 28, g: 4, a: 9, pm: 5, rat: 7.2 }),
  makeSkater('p-noren-06', 'Axel', 'Norén', 6, 26, 'SWE', 'R', 'RD', 'TWD', 'PRO', 'oilmen', 3_400_000, 2, 'ONE_WAY', 79, { defensivePositioning: 83, passing: 81, shotBlocking: 82 }, 81, true, { gp: 28, g: 2, a: 11, pm: 4, rat: 7.1 }),
  makeSkater('p-kulka-12', 'Ben', 'Kulka', 12, 28, 'SVK', 'L', 'LD', 'DFD', 'PRO', 'oilmen', 2_050_000, 1, 'ONE_WAY', 76, { shotBlocking: 82, defensivePositioning: 80, pkAwareness: 81 }, 77, true, { gp: 25, g: 1, a: 5, pm: 2, rat: 6.9 }),
  makeSkater('p-keller-05', 'Tom', 'Keller', 5, 25, 'SUI', 'R', 'RD', 'TWD', 'PRO', 'oilmen', 1_100_000, 2, 'TWO_WAY', 75, { passing: 77, speed: 78, stickChecking: 78 }, 78, true, { gp: 22, g: 2, a: 6, pm: 1, rat: 6.8 }),
  // Backup Goalie
  makeGoalie('p-parker-30', 'Cole', 'Parker', 30, 27, 'CAN', 'BTF', 'PRO', 'oilmen', 1_100_000, 2, 'TWO_WAY', 79, 80),
  // Farm & Trade targets + Draft prospects + UFA Free Agents
  makeSkater('p-mercer-81', 'Kieran', 'Mercer', 81, 25, 'USA', 'R', 'RW', 'SNP', 'PRO', 'grizzlies', 7_200_000, 4, 'ONE_WAY', 87, { wristShot: 92, accuracy: 91, finishing: 90, speed: 88 }, 89, true, { gp: 27, g: 16, a: 15, pm: 8, rat: 8.1 }),
  makeSkater('p-berglund-37', 'Per', 'Berglund', 37, 29, 'SWE', 'L', 'C', 'TWF', 'PRO', 'grizzlies', 6_400_000, 2, 'ONE_WAY', 85, { faceoffs: 92, defensivePositioning: 91, pkAwareness: 90, stickChecking: 89 }, 85, true, { gp: 27, g: 9, a: 16, pm: 11, rat: 7.8 }),
  makeSkater('p-mccall-73', 'Connor', 'McCall', 73, 24, 'USA', 'R', 'RD', 'OFD', 'PRO', 'grizzlies', 6_900_000, 5, 'ONE_WAY', 86, { passing: 89, speed: 88, bodyChecking: 84, slapShot: 87 }, 90, true, { gp: 27, g: 6, a: 19, pm: 9, rat: 7.9 }),
  makeSkater('p-nyman-40', 'Oskar', 'Nyman', 40, 23, 'FIN', 'L', 'C', 'PLM', 'PRO', 'voyagers', 7_800_000, 4, 'ONE_WAY', 88, { passing: 93, puckControl: 92, offensiveAwareness: 92, wristShot: 89 }, 92, true, { gp: 28, g: 14, a: 22, pm: 13, rat: 8.3 }),
  // Scoutable Draft Prospects (unscouted intervals)
  makeSkater('p-lindgren-d1', 'Emil', 'Lindgren', 27, 18, 'SWE', 'L', 'LD', 'OFD', 'JUNIOR', 'royals', 0, 0, 'JUNIOR', 71, { speed: 80, passing: 79, offensiveAwareness: 78 }, 91, false, { gp: 18, g: 5, a: 14, pm: 9, rat: 7.9 }),
  makeSkater('p-horak-d2', 'Šimon', 'Horák', 15, 18, 'SVK', 'R', 'RW', 'PWF', 'JUNIOR', 'royals', 0, 0, 'JUNIOR', 69, { strength: 77, wristShot: 76, bodyChecking: 76 }, 87, false, { gp: 17, g: 11, a: 8, pm: 6, rat: 7.5 }),
  makeSkater('p-salminen-d3', 'Mikael', 'Salminen', 33, 18, 'FIN', 'L', 'C', 'TWF', 'JUNIOR', 'royals', 0, 0, 'JUNIOR', 70, { faceoffs: 76, defensivePositioning: 75, passing: 75 }, 88, false, { gp: 19, g: 8, a: 13, pm: 10, rat: 7.7 }),
  // Free Agents (UFA pool)
  makeSkater('p-ufa-brandt', 'Kamil', 'Brandt', 17, 29, 'GER', 'L', 'LW', 'PLM', 'PRO', 'free_agency', 3_600_000, 2, 'ONE_WAY', 80, { passing: 85, poise: 84, offensiveAwareness: 83 }, 80, true, { gp: 0, g: 0, a: 0, pm: 0, rat: 7.3 }),
  makeSkater('p-ufa-calder', 'Ethan', 'Calder', 44, 30, 'CAN', 'R', 'RD', 'DFD', 'PRO', 'free_agency', 2_400_000, 1, 'ONE_WAY', 78, { shotBlocking: 86, strength: 85, defensivePositioning: 84 }, 78, true, { gp: 0, g: 0, a: 0, pm: 0, rat: 7.1 }),
  makeGoalie('p-ufa-lind', 'Emil', 'Lind', 31, 28, 'SWE', 'HYB', 'PRO', 'free_agency', 2_800_000, 2, 'ONE_WAY', 81, 82),
];

export interface PlayerEditorialMeta {
  traits: string[];
  pros: string[];
  cons: string[];
  careerRows: Array<{ s: string; tm: string; gp: number; g?: number; a?: number; pts?: number; pm?: string; w?: number; sv?: string; gaa?: string }>;
  last5: Array<{ opp: string; score: string; rat: number }>;
  per60: Record<'season' | 'last10' | '5v5' | 'pp', Array<{ label: string; val: string; pct: number; color: string }>>;
}

export function getPlayerEditorialMeta(player: Player): PlayerEditorialMeta {
  const isG = player.position === 'G';
  const baseRat = player.currentSeasonStats.averageRating;
  const gBase = Math.max(0.25, +(player.currentSeasonStats.goals / Math.max(1, player.currentSeasonStats.gamesPlayed) * 3.1).toFixed(2));
  const aBase = Math.max(0.35, +(player.currentSeasonStats.assists / Math.max(1, player.currentSeasonStats.gamesPlayed) * 3.1).toFixed(2));
  const p = (n: number) => Math.max(25, Math.min(98, Math.round(n)));

  return {
    traits: isG
      ? ['Rychlá lapačka nad ramenem', 'Minimální dorážky do nebezpečného slotu', 'Stabilní přesun při křížném pasu']
      : player.role === 'SNP'
        ? ['Rychlé uvolnění zápěstím', 'Vyhledává pozici na kruhu v přesilovce', 'Nebezpečný z dorážek před brankou']
        : player.role === 'OFD'
          ? ['Vyváží puk z vlastního pásma', 'Diriguje přesilovku od modré čáry']
          : player.role === 'DFD' || player.role === 'GRN'
            ? ['Spolehlivě čistí předbrankový prostor', 'Obětavě padá do tvrdých střel']
            : ['Dominantní čtení hry v útočném pásmu', 'Přesná křížná přihrávka v PP1', 'Klid při rozehrávce pod tlakem'],
    pros: isG
      ? [
          'Špičkové vykrývání střeleckých úhlů v předbrankovém prostoru',
          'Vysoká mentální konzistence v těsných zápasech i play-off',
          'Nízký počet inkasovaných gólů z druhých dorážek',
        ]
      : [
          `Nadprůměrná role ${player.role} pro první dvě formace`,
          'Rychlá reakce v přechodu ze středního do útočného pásma',
          'Silný pozitivní vliv na chemii spoluhráčů v lajně',
        ],
    cons: player.scouting.isFullyScouted
      ? [
          isG ? 'Průměrná hra holí při napadání za brankou' : 'Vyšší únava při nasazování nad 20 minut na zápas',
          player.position === 'C' ? 'Někdy riskuje průnikovou přihrávku v oslabení' : 'Prostor pro zlepšení v defenzivním postavení',
        ]
      : [
          'Neproskautovaný prospekt — aktuální atributy jsou zobrazeny v intervalu',
          'Konečný strop potenciálu se zpřesní po nasazení skauta',
        ],
    careerRows: isG
      ? [
          { s: '26–27', tm: 'PRV', gp: 44, w: 28, sv: '.918', gaa: '2.39' },
          { s: '27–28', tm: 'EDM', gp: 52, w: 34, sv: '.925', gaa: '2.18' },
          { s: '28–29', tm: player.playingTeamId.toUpperCase().slice(0, 3), gp: player.currentSeasonStats.gamesPlayed, w: Math.round(player.currentSeasonStats.gamesPlayed * 0.65), sv: `.${Math.round((player.currentSeasonStats.savePct ?? 92) * 10)}`, gaa: (player.currentSeasonStats.gaa ?? 2.2).toFixed(2) },
        ]
      : [
          { s: '26–27', tm: player.leagueTier === 'JUNIOR' ? 'KIN' : 'PRV', gp: 62, g: Math.max(4, Math.round(player.currentSeasonStats.goals * 1.4)), a: Math.max(6, Math.round(player.currentSeasonStats.assists * 1.5)), pts: Math.max(10, Math.round((player.currentSeasonStats.goals + player.currentSeasonStats.assists) * 1.45)), pm: `+${Math.max(2, player.currentSeasonStats.plusMinus)}` },
          { s: '27–28', tm: player.leagueTier === 'JUNIOR' ? 'KIN' : 'EDM', gp: 74, g: Math.max(6, Math.round(player.currentSeasonStats.goals * 1.8)), a: Math.max(8, Math.round(player.currentSeasonStats.assists * 1.9)), pts: Math.max(14, Math.round((player.currentSeasonStats.goals + player.currentSeasonStats.assists) * 1.85)), pm: `+${Math.max(4, player.currentSeasonStats.plusMinus + 3)}` },
          { s: '28–29', tm: player.playingTeamId.toUpperCase().slice(0, 3), gp: player.currentSeasonStats.gamesPlayed, g: player.currentSeasonStats.goals, a: player.currentSeasonStats.assists, pts: player.currentSeasonStats.goals + player.currentSeasonStats.assists, pm: player.currentSeasonStats.plusMinus >= 0 ? `+${player.currentSeasonStats.plusMinus}` : `${player.currentSeasonStats.plusMinus}` },
        ],
    last5: [
      { opp: 'voyagers', score: '4–2', rat: Math.min(9.6, +(baseRat + 0.3).toFixed(1)) },
      { opp: 'flamesmen', score: '2–3p', rat: Math.max(5.8, +(baseRat - 0.6).toFixed(1)) },
      { opp: 'mariners', score: '5–1', rat: Math.min(9.7, +(baseRat + 0.7).toFixed(1)) },
      { opp: 'towers', score: '3–0', rat: Math.min(9.4, +(baseRat + 0.1).toFixed(1)) },
      { opp: 'demons', score: '4–3', rat: Math.max(6.2, +(baseRat - 0.2).toFixed(1)) },
    ],
    per60: isG
      ? {
          season: [
            { label: 'SV %', val: '.926', pct: 92, color: '#34d399' },
            { label: 'GAA', val: '2.18', pct: 90, color: '#38bdf8' },
            { label: 'High-Danger', val: '.862', pct: 88, color: '#eab308' },
            { label: 'GSAx/60', val: '+0.62', pct: 91, color: '#e05a2b' },
            { label: 'Dorážky', val: '91%', pct: 86, color: '#6366f1' },
            { label: 'Křížný pas', val: '88%', pct: 87, color: '#14b8a6' },
            { label: 'Rozehrávka', val: '81%', pct: 68, color: '#94a3b8' },
          ],
          last10: [
            { label: 'SV %', val: '.934', pct: 96, color: '#34d399' },
            { label: 'GAA', val: '1.94', pct: 95, color: '#38bdf8' },
            { label: 'High-Danger', val: '.878', pct: 92, color: '#eab308' },
            { label: 'GSAx/60', val: '+0.84', pct: 95, color: '#e05a2b' },
            { label: 'Dorážky', val: '93%', pct: 91, color: '#6366f1' },
            { label: 'Křížný pas', val: '90%', pct: 90, color: '#14b8a6' },
            { label: 'Rozehrávka', val: '83%', pct: 74, color: '#94a3b8' },
          ],
          '5v5': [
            { label: 'SV %', val: '.931', pct: 94, color: '#34d399' },
            { label: 'GAA', val: '1.98', pct: 92, color: '#38bdf8' },
            { label: 'High-Danger', val: '.871', pct: 89, color: '#eab308' },
            { label: 'GSAx/60', val: '+0.54', pct: 86, color: '#e05a2b' },
            { label: 'Dorážky', val: '92%', pct: 88, color: '#6366f1' },
            { label: 'Křížný pas', val: '87%', pct: 84, color: '#14b8a6' },
            { label: 'Rozehrávka', val: '82%', pct: 70, color: '#94a3b8' },
          ],
          pp: [
            { label: 'PK SV %', val: '.894', pct: 88, color: '#34d399' },
            { label: 'PK GAA', val: '4.12', pct: 82, color: '#38bdf8' },
            { label: 'High-Danger', val: '.811', pct: 84, color: '#eab308' },
            { label: 'GSAx/60', val: '+0.41', pct: 85, color: '#e05a2b' },
            { label: 'Dorážky', val: '88%', pct: 82, color: '#6366f1' },
            { label: 'Křížný pas', val: '84%', pct: 83, color: '#14b8a6' },
            { label: 'Rozehrávka', val: '79%', pct: 66, color: '#94a3b8' },
          ],
        }
      : {
          season: [
            { label: 'Góly/60', val: gBase.toFixed(2), pct: p(gBase * 52), color: '#e05a2b' },
            { label: 'xG/60', val: (gBase * 0.91).toFixed(2), pct: p(gBase * 48), color: '#ef4444' },
            { label: 'Asist./60', val: aBase.toFixed(2), pct: p(aBase * 46), color: '#38bdf8' },
            { label: 'SOG/60', val: (gBase * 5.8 + 3.2).toFixed(1), pct: p(gBase * 42 + 24), color: '#eab308' },
            { label: 'Buly %', val: player.position === 'C' ? '56.4%' : '—', pct: player.position === 'C' ? 89 : 40, color: '#34d399' },
            { label: 'Zone Entry', val: '13.4', pct: p(72 + (baseRat - 7) * 14), color: '#6366f1' },
            { label: 'Odebírání', val: '2.6', pct: 74, color: '#14b8a6' },
            { label: 'Bloky/60', val: player.position === 'LD' || player.position === 'RD' ? '3.4' : '1.1', pct: player.position === 'LD' || player.position === 'RD' ? 82 : 52, color: '#64748b' },
          ],
          last10: [
            { label: 'Góly/60', val: (gBase * 1.18).toFixed(2), pct: p(gBase * 60), color: '#e05a2b' },
            { label: 'xG/60', val: (gBase * 1.05).toFixed(2), pct: p(gBase * 55), color: '#ef4444' },
            { label: 'Asist./60', val: (aBase * 1.14).toFixed(2), pct: p(aBase * 53), color: '#38bdf8' },
            { label: 'SOG/60', val: (gBase * 6.4 + 3.6).toFixed(1), pct: p(gBase * 46 + 26), color: '#eab308' },
            { label: 'Buly %', val: player.position === 'C' ? '59.1%' : '—', pct: player.position === 'C' ? 94 : 42, color: '#34d399' },
            { label: 'Zone Entry', val: '15.1', pct: 91, color: '#6366f1' },
            { label: 'Odebírání', val: '3.0', pct: 81, color: '#14b8a6' },
            { label: 'Bloky/60', val: player.position === 'LD' || player.position === 'RD' ? '3.8' : '1.4', pct: player.position === 'LD' || player.position === 'RD' ? 88 : 59, color: '#64748b' },
          ],
          '5v5': [
            { label: 'Góly/60', val: (gBase * 0.82).toFixed(2), pct: p(gBase * 44), color: '#e05a2b' },
            { label: 'xG/60', val: (gBase * 0.78).toFixed(2), pct: p(gBase * 42), color: '#ef4444' },
            { label: 'Asist./60', val: (aBase * 0.86).toFixed(2), pct: p(aBase * 40), color: '#38bdf8' },
            { label: 'SOG/60', val: (gBase * 4.9 + 2.8).toFixed(1), pct: p(gBase * 38 + 22), color: '#eab308' },
            { label: 'Buly %', val: player.position === 'C' ? '54.8%' : '—', pct: player.position === 'C' ? 84 : 38, color: '#34d399' },
            { label: 'Zone Entry', val: '11.9', pct: 78, color: '#6366f1' },
            { label: 'Odebírání', val: '2.9', pct: 79, color: '#14b8a6' },
            { label: 'Bloky/60', val: player.position === 'LD' || player.position === 'RD' ? '3.5' : '1.2', pct: player.position === 'LD' || player.position === 'RD' ? 84 : 56, color: '#64748b' },
          ],
          pp: [
            { label: 'PP Góly/60', val: (gBase * 1.48).toFixed(2), pct: p(gBase * 68), color: '#e05a2b' },
            { label: 'PP xG/60', val: (gBase * 1.32).toFixed(2), pct: p(gBase * 62), color: '#ef4444' },
            { label: 'PP As./60', val: (aBase * 1.62).toFixed(2), pct: p(aBase * 64), color: '#38bdf8' },
            { label: 'PP SOG/60', val: (gBase * 8.2 + 4.5).toFixed(1), pct: 95, color: '#eab308' },
            { label: 'Buly %', val: player.position === 'C' ? '61.2%' : '—', pct: player.position === 'C' ? 96 : 45, color: '#34d399' },
            { label: 'One-Timer', val: '7.4', pct: 90, color: '#6366f1' },
            { label: 'Zóna drž.', val: '82%', pct: 88, color: '#14b8a6' },
            { label: 'Zisk puku', val: '1.8', pct: 68, color: '#64748b' },
          ],
        },
  };
}

export interface InboxMessage {
  id: string;
  category: 'scouting' | 'squad' | 'league';
  title: string;
  sender: string;
  dateLabel: string;
  preview: string;
  body: string;
  unread: boolean;
  playerId?: string;
  actionType?: 'profile' | 'tactics' | 'scouting' | 'album';
  actionLabel?: string;
}

export const INITIAL_INBOX_MESSAGES: InboxMessage[] = [
  {
    id: 'msg-1',
    category: 'squad',
    title: 'Nový milník v Trenérském albu',
    sender: 'Vedení soutěže · Archív karet',
    dateLabel: 'Dnes',
    preview: 'Odchovanec Lukáš Vrána přidal pamětní edici Playoff Hero do alba.',
    body: 'Váš bývalý svěřenec z juniorky Lukáš Vrána si svými výkony v rozhodujícím 7. zápase série vysloužil speciální edici Playoff Hero. Historický snapshot jeho karty byl trvale uložen do Trenérského alba, kde jej můžete porovnat s jeho juniorskou Prospect kartou.',
    unread: true,
    playerId: 'p-vrana-hero',
    actionType: 'album',
    actionLabel: 'Otevřít Trenérské album',
  },
  {
    id: 'msg-2',
    category: 'scouting',
    title: 'Skautský report připraven (U18)',
    sender: 'Šéfskaut · Region Skandinávie',
    dateLabel: 'Včera',
    preview: 'Emil Lindgren (LD, OFD) čeká na finální potvrzení stropu potenciálu.',
    body: 'Náš pozorovatel sledoval poslední tři utkání juniorky ve Švédsku. Obránce Emil Lindgren vykazuje nadprůměrné bruslení a schopnost zakládat první přihrávku pod tlakem. V sekci Skautské centrum můžete jedním kliknutím dokončit kompletní analýzu (100 %).',
    unread: true,
    playerId: 'p-lindgren-d1',
    actionType: 'scouting',
    actionLabel: 'Přejít do Skautingu',
  },
  {
    id: 'msg-3',
    category: 'league',
    title: 'Taktická zpráva před duelem s Bostonem',
    sender: 'Asistent trenéra',
    dateLabel: 'Před 2 dny',
    preview: 'První útok drží chemii +5 a soupeř má slabší oslabení z levého kruhu.',
    body: 'Videoanalýza potvrdila, že Boston Grizzlies brání oslabení pasivnějším čtvercem. Doporučujeme nasadit v přesilovce PP1 hráče s opačným držením hole na levý kruh (one-timer) a nechat první formaci hrát přes 20 minut.',
    unread: true,
    actionType: 'tactics',
    actionLabel: 'Otevřít Taktiku & PP1',
  },
  {
    id: 'msg-4',
    category: 'squad',
    title: 'Poznámka k brankářské jedničce',
    sender: 'Trenér brankářů',
    dateLabel: 'Před 4 dny',
    preview: 'Tomáš Kovář drží 93.9 % úspěšnost v reprezentaci i vysokou jistotu.',
    body: 'Kovář podává v posledních pěti zápasech mimořádně vyrovnané výkony. Pokud nás ale čekají dva zápasy ve dvou dnech, doporučuji nasadit jako zálohu Colea Parkera.',
    unread: false,
    playerId: 'p-dostal-nat',
    actionType: 'profile',
    actionLabel: 'Zobrazit profil brankáře',
  },
];

export interface FixtureItem {
  id: number;
  month: string;
  date: string;
  comp: string;
  oppId: string;
  oppName: string;
  venue: 'D' | 'V';
  badge: '' | 'V' | 'VP' | 'PP' | 'P' | 'LIVE';
  score: string;
  scorers: string;
  isNext?: boolean;
}

export const INITIAL_FIXTURES: FixtureItem[] = [
  { id: 1, month: 'ŘÍJEN 2028', date: 'So 14. 10.', comp: 'LIG', oppId: 'voyagers', oppName: 'Vancouver Voyagers', venue: 'D', badge: 'V', score: '4–2', scorers: "McDairmid 14', 48', Dvořák 29', Lindqvist 59'" },
  { id: 2, month: 'ŘÍJEN 2028', date: 'St 18. 10.', comp: 'LIG', oppId: 'flamesmen', oppName: 'Calgary Flamesmen', venue: 'V', badge: 'PP', score: '2–3p', scorers: "Lindholm 21', McDairmid 55'" },
  { id: 3, month: 'ŘÍJEN 2028', date: 'So 21. 10.', comp: 'LIG', oppId: 'mariners', oppName: 'Seattle Mariners', venue: 'D', badge: 'V', score: '5–1', scorers: "Dvořák 9', 34', McDairmid 18', Král 42', Holm 51'" },
  { id: 4, month: 'LISTOPAD 2028', date: 'Čt 2. 11.', comp: 'LIG', oppId: 'towers', oppName: 'Toronto Towers', venue: 'V', badge: 'V', score: '3–0', scorers: "McDairmid 11', Karlsson 38', Lindqvist 58' (SO: Kovář)" },
  { id: 5, month: 'LISTOPAD 2028', date: 'So 11. 11.', comp: 'LIG', oppId: 'demons', oppName: 'New Jersey Demons', venue: 'D', badge: 'VP', score: '4–3sn', scorers: "Lindholm 8', McDairmid 33', Král 49'" },
  { id: 6, month: 'LISTOPAD 2028', date: 'Út 21. 11.', comp: 'LIG', oppId: 'grizzlies', oppName: 'Boston Grizzlies', venue: 'V', badge: 'P', score: '1–3', scorers: "Dvořák 44'" },
  { id: 7, month: 'PROSINEC 2028', date: 'St 6. 12.', comp: 'LIG', oppId: 'grizzlies', oppName: 'Boston Grizzlies', venue: 'D', badge: 'LIVE', score: '19:30', scorers: 'Nadcházející zápas · Northern Ice Place', isNext: true },
  { id: 8, month: 'PROSINEC 2028', date: 'So 9. 12.', comp: 'LIG', oppId: 'voyagers', oppName: 'Vancouver Voyagers', venue: 'V', badge: '', score: '20:00', scorers: 'Venkovní duel o 1. místo divize' },
  { id: 9, month: 'PROSINEC 2028', date: 'St 13. 12.', comp: 'LIG', oppId: 'flamesmen', oppName: 'Calgary Flamesmen', venue: 'D', badge: '', score: '19:00', scorers: 'Divizní derby' },
  { id: 10, month: 'PROSINEC 2028', date: 'So 16. 12.', comp: 'LIG', oppId: 'mariners', oppName: 'Seattle Mariners', venue: 'V', badge: '', score: '19:30', scorers: '' },
];

export interface StandingRow {
  pos: number;
  id: string;
  name: string;
  gp: number;
  w: number;
  ot: number;
  l: number;
  gf: number;
  ga: number;
  pts: number;
}

export const INITIAL_STANDINGS: StandingRow[] = [
  { pos: 1, id: 'voyagers', name: 'Vancouver Voyagers', gp: 28, w: 18, ot: 5, l: 5, gf: 98, ga: 71, pts: 41 },
  { pos: 2, id: 'oilmen', name: 'Edmonton Oilmen', gp: 28, w: 18, ot: 3, l: 7, gf: 104, ga: 76, pts: 39 },
  { pos: 3, id: 'flamesmen', name: 'Calgary Flamesmen', gp: 28, w: 16, ot: 5, l: 7, gf: 91, ga: 77, pts: 37 },
  { pos: 4, id: 'mariners', name: 'Seattle Mariners', gp: 27, w: 14, ot: 4, l: 9, gf: 83, ga: 79, pts: 32 },
  { pos: 5, id: 'towers', name: 'Toronto Towers', gp: 28, w: 13, ot: 5, l: 10, gf: 87, ga: 86, pts: 31 },
  { pos: 6, id: 'grizzlies', name: 'Boston Grizzlies', gp: 27, w: 13, ot: 4, l: 10, gf: 80, ga: 78, pts: 30 },
  { pos: 7, id: 'demons', name: 'New Jersey Demons', gp: 28, w: 11, ot: 5, l: 12, gf: 75, ga: 84, pts: 27 },
  { pos: 8, id: 'bears', name: 'Providence Bears', gp: 28, w: 9, ot: 6, l: 13, gf: 69, ga: 89, pts: 24 },
];

export const PLAYOFF_BRACKET_SERIES = [
  { round: 'Čtvrtfinále', homeId: 'voyagers', home: 'Vancouver', awayId: 'mariners', away: 'Seattle', score: '4 : 2', winner: 'home' },
  { round: 'Čtvrtfinále', homeId: 'oilmen', home: 'Edmonton', awayId: 'flamesmen', away: 'Calgary', score: '4 : 1', winner: 'home' },
  { round: 'Čtvrtfinále', homeId: 'grizzlies', home: 'Boston', awayId: 'towers', away: 'Toronto', score: '4 : 3', winner: 'home' },
  { round: 'Čtvrtfinále', homeId: 'demons', home: 'New Jersey', awayId: 'bears', away: 'Providence', score: '4 : 2', winner: 'home' },
  { round: 'Semifinále', homeId: 'oilmen', home: 'Edmonton', awayId: 'voyagers', away: 'Vancouver', score: '4 : 2', winner: 'home' },
  { round: 'Semifinále', homeId: 'grizzlies', home: 'Boston', awayId: 'demons', away: 'New Jersey', score: '4 : 1', winner: 'home' },
  { round: 'Finále Poháru', homeId: 'oilmen', home: 'Edmonton', awayId: 'grizzlies', away: 'Boston', score: '4 : 3', winner: 'home' },
];

export const STAFF_MEMBERS = {
  coaching: [
    { role: 'Hlavní trenér', name: 'Váš profil', end: '2031' },
    { role: 'Asistent (Přesilovky)', name: 'Henrik Sjöberg', end: '2030' },
    { role: 'Asistent (Obrana & PK)', name: 'Petr Malý', end: '2029' },
    { role: 'Trenér brankářů', name: 'Mikko Rinne', end: '2030' },
    { role: 'Kondiční trenér', name: 'Claire Dawson', end: '2029' },
  ],
  scouting: [
    { role: 'Šéfskaut', name: 'Martin Novák', end: '2031' },
    { role: 'Skaut · Kanada', name: 'Grant Holloway', end: '2029' },
    { role: 'Skaut · Skandinávie', name: 'Anders Lind', end: '2030' },
    { role: 'Skaut · Střední Evropa', name: 'Jakub Doseděl', end: '2030' },
    { role: 'Datový analytik', name: 'Sora Takahashi', end: '2029' },
  ],
  medical: [
    { role: 'Hlavní lékař', name: 'Dr. Pavel Veselý', end: '2031' },
    { role: 'Fyzioterapeut', name: 'Rachel Moore', end: '2029' },
    { role: 'Sportovní vědec', name: 'Lukas Weber', end: '2030' },
    { role: 'Masér & regenerace', name: 'Tomáš Kratochvíl', end: '2029' },
  ],
};

export const TROPHY_HISTORY: Array<{ kind: 'cup' | 'shield' | 'classic'; title: string; count: number; years: string }> = [
  { kind: 'cup', title: 'Hlavní Pohár', count: 3, years: '2024, 2026, 2028' },
  { kind: 'shield', title: 'Prezidentská trofej', count: 2, years: '2025, 2028' },
  { kind: 'classic', title: 'Pohár Západu', count: 4, years: '2022, 2024, 2026, 2028' },
  { kind: 'cup', title: 'Farmářský pohár', count: 2, years: '2021, 2023' },
  { kind: 'shield', title: 'Juniorský titul U20', count: 1, years: '2020' },
];
