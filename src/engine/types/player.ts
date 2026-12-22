import type { PlayerAppearance } from '../appearance/generator';

export const NATION_CODES = [
  'CAN',
  'USA',
  'SWE',
  'FIN',
  'CZE',
  'SVK',
  'SUI',
  'GER',
  'LAT',
  'DEN',
  'AUT',
  'NOR',
  'FRA',
  'KAZ',
  'SLO',
  'GBR',
] as const;

export type NationCode = (typeof NATION_CODES)[number];

export type LeagueTier = 'JUNIOR' | 'FARM' | 'PRO' | 'INTERNATIONAL';

export type SkaterPosition = 'LW' | 'C' | 'RW' | 'LD' | 'RD';
export type GoaliePosition = 'G';
export type PlayerPosition = SkaterPosition | GoaliePosition;

export type ForwardRole = 'SNP' | 'PLM' | 'PWF' | 'TWF' | 'GRN';
export type DefenseRole = 'OFD' | 'TWD' | 'DFD';
export type GoalieRole = 'HYB' | 'BTF' | 'ATH';
export type PlayerRole = ForwardRole | DefenseRole | GoalieRole;

export type Handedness = 'L' | 'R';

export interface SkaterAttributes {
  // 1. Skating (4)
  speed: number;
  acceleration: number;
  agility: number;
  balance: number;
  // 2. Shooting (4)
  wristShot: number;
  slapShot: number;
  accuracy: number;
  finishing: number;
  // 3. Passing & Hands (4)
  passing: number;
  puckControl: number;
  deking: number;
  faceoffs: number;
  // 4. Defense (4)
  stickChecking: number;
  shotBlocking: number;
  defensivePositioning: number;
  pkAwareness: number;
  // 5. Physical (4)
  strength: number;
  bodyChecking: number;
  stamina: number;
  durability: number;
  // 6. Hockey IQ (4)
  offensiveAwareness: number;
  poise: number;
  discipline: number;
  workRate: number;
}

export interface GoalieAttributes {
  // 1. Reflexes (4)
  glove: number;
  blocker: number;
  lowCoverage: number;
  deflectionReaction: number;
  // 2. Positioning (4)
  angles: number;
  creaseDepth: number;
  crossIceReading: number;
  screenVision: number;
  // 3. Rebound Control (4)
  reboundAbsorb: number;
  freezePuck: number;
  secondSave: number;
  slotControl: number;
  // 4. Movement (4)
  lateralMovement: number;
  recovery: number;
  agility: number;
  balance: number;
  // 5. Puckhandling (4)
  behindNet: number;
  outletPassing: number;
  pokeCheck: number;
  stickSafety: number;
  // 6. Poise & Conditioning (4)
  poise: number;
  consistency: number;
  stamina: number;
  durability: number;
}

export type SkaterSummaryKey = 'skating' | 'shooting' | 'passing' | 'defense' | 'physical' | 'iq';
export type GoalieSummaryKey =
  | 'reflexes'
  | 'positioning'
  | 'rebounds'
  | 'movement'
  | 'puckhandling'
  | 'poise';

export const SKATER_ATTRIBUTE_GROUPS: ReadonlyArray<{
  groupKey: SkaterSummaryKey;
  attributes: ReadonlyArray<keyof SkaterAttributes>;
}> = [
  { groupKey: 'skating', attributes: ['speed', 'acceleration', 'agility', 'balance'] },
  { groupKey: 'shooting', attributes: ['wristShot', 'slapShot', 'accuracy', 'finishing'] },
  { groupKey: 'passing', attributes: ['passing', 'puckControl', 'deking', 'faceoffs'] },
  {
    groupKey: 'defense',
    attributes: ['stickChecking', 'shotBlocking', 'defensivePositioning', 'pkAwareness'],
  },
  { groupKey: 'physical', attributes: ['strength', 'bodyChecking', 'stamina', 'durability'] },
  { groupKey: 'iq', attributes: ['offensiveAwareness', 'poise', 'discipline', 'workRate'] },
];

export const GOALIE_ATTRIBUTE_GROUPS: ReadonlyArray<{
  groupKey: GoalieSummaryKey;
  attributes: ReadonlyArray<keyof GoalieAttributes>;
}> = [
  {
    groupKey: 'reflexes',
    attributes: ['glove', 'blocker', 'lowCoverage', 'deflectionReaction'],
  },
  {
    groupKey: 'positioning',
    attributes: ['angles', 'creaseDepth', 'crossIceReading', 'screenVision'],
  },
  {
    groupKey: 'rebounds',
    attributes: ['reboundAbsorb', 'freezePuck', 'secondSave', 'slotControl'],
  },
  { groupKey: 'movement', attributes: ['lateralMovement', 'recovery', 'agility', 'balance'] },
  {
    groupKey: 'puckhandling',
    attributes: ['behindNet', 'outletPassing', 'pokeCheck', 'stickSafety'],
  },
  { groupKey: 'poise', attributes: ['poise', 'consistency', 'stamina', 'durability'] },
];

export type CardSummaryMetrics =
  | {
      kind: 'skater';
      keys: readonly SkaterSummaryKey[];
      values: Record<SkaterSummaryKey, number>;
    }
  | {
      kind: 'goalie';
      keys: readonly GoalieSummaryKey[];
      values: Record<GoalieSummaryKey, number>;
    };

export type MaterialRarity = 'PROSPECT' | 'STANDARD' | 'IMPACT' | 'ELITE';

export type MilestoneEdition =
  | 'JUNIOR_CHAMPION'
  | 'CALL_UP_GRADUATE'
  | 'PLAYOFF_HERO'
  | 'AWARD_WINNER'
  | 'CLUB_LEGEND'
  | 'NATIONAL_CREST';

export type CardVisualSurface = MaterialRarity | 'PLAYOFF_HERO' | 'NATIONAL_CREST';

export type TrainingFocus =
  | 'SKATING'
  | 'SHOOTING'
  | 'PASSING'
  | 'DEFENSE'
  | 'PHYSICAL'
  | 'IQ'
  | 'GOALIE_REFLEXES'
  | 'GOALIE_POSITIONING'
  | 'ROLE_RETRAIN';

export type ContractType = 'JUNIOR' | 'TWO_WAY' | 'ONE_WAY';

export interface PlayerContract {
  type: ContractType;
  salaryUsd: number;
  yearsRemaining: number;
}

export interface ScoutingVisibility {
  isFullyScouted: boolean;
  ovrRange?: [number, number];
  potentialCapsulesRange?: [1 | 2 | 3 | 4 | 5, 1 | 2 | 3 | 4 | 5];
  potentialCeilingRange: [number, number];
}

export interface PlayerSeasonStats {
  seasonLabel: string;
  leagueTier: LeagueTier;
  teamId: string;
  gamesPlayed: number;
  goals: number;
  assists: number;
  plusMinus: number;
  pim: number;
  savePct?: number;
  gaa?: number;
  averageRating: number;
}

interface BasePlayer {
  id: string;
  firstName: string;
  lastName: string;
  jerseyNumber: number;
  age: number;
  nationality: NationCode;
  handedness: Handedness;
  heightCm: number;
  weightKg: number;
  leagueTier: LeagueTier;
  playingTeamId: string;
  proRightsTeamId: string | null;
  potentialCeiling: number;
  morale: number;
  stamina: number;
  trainingFocus: TrainingFocus;
  retrainTargetRole?: PlayerRole;
  contract: PlayerContract;
  cardSerial: string;
  cardImageUrl?: string;
  appearance?: PlayerAppearance;
  milestoneEditions: MilestoneEdition[];
  activeMilestone?: MilestoneEdition;
  scouting: ScoutingVisibility;
  currentSeasonStats: PlayerSeasonStats;
}

export interface SkaterPlayer extends BasePlayer {
  position: SkaterPosition;
  role: ForwardRole | DefenseRole;
  attributes: SkaterAttributes;
}

export interface GoaliePlayer extends BasePlayer {
  position: GoaliePosition;
  role: GoalieRole;
  attributes: GoalieAttributes;
}

export type Player = SkaterPlayer | GoaliePlayer;
