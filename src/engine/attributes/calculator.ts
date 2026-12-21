import type {
  CardSummaryMetrics,
  CardVisualSurface,
  DefenseRole,
  ForwardRole,
  GoalieAttributes,
  GoalieRole,
  GoalieSummaryKey,
  LeagueTier,
  MaterialRarity,
  MilestoneEdition,
  PlayerPosition,
  PlayerRole,
  SkaterAttributes,
  SkaterSummaryKey,
} from '../types/player';

const SKATER_KEYS: readonly SkaterSummaryKey[] = [
  'skating',
  'shooting',
  'passing',
  'defense',
  'physical',
  'iq',
];

const GOALIE_KEYS: readonly GoalieSummaryKey[] = [
  'reflexes',
  'positioning',
  'rebounds',
  'movement',
  'puckhandling',
  'poise',
];

export function clampAttribute(value: number): number {
  if (!Number.isFinite(value)) {
    return 1;
  }
  const rounded = Math.round(value);
  if (rounded < 1) return 1;
  if (rounded > 99) return 99;
  return rounded;
}

function averageAttributes(values: readonly number[]): number {
  if (values.length === 0) return 1;
  const total = values.reduce((acc, v) => acc + clampAttribute(v), 0);
  return clampAttribute(total / values.length);
}

function isGoalieAttributes(
  position: PlayerPosition,
  attributes: SkaterAttributes | GoalieAttributes,
): attributes is GoalieAttributes {
  return position === 'G' || 'glove' in attributes;
}

export function computeCardSummaryMetrics(
  position: PlayerPosition,
  attributes: SkaterAttributes | GoalieAttributes,
): CardSummaryMetrics {
  if (isGoalieAttributes(position, attributes)) {
    return {
      kind: 'goalie',
      keys: GOALIE_KEYS,
      values: {
        reflexes: averageAttributes([
          attributes.glove,
          attributes.blocker,
          attributes.lowCoverage,
          attributes.deflectionReaction,
        ]),
        positioning: averageAttributes([
          attributes.angles,
          attributes.creaseDepth,
          attributes.crossIceReading,
          attributes.screenVision,
        ]),
        rebounds: averageAttributes([
          attributes.reboundAbsorb,
          attributes.freezePuck,
          attributes.secondSave,
          attributes.slotControl,
        ]),
        movement: averageAttributes([
          attributes.lateralMovement,
          attributes.recovery,
          attributes.agility,
          attributes.balance,
        ]),
        puckhandling: averageAttributes([
          attributes.behindNet,
          attributes.outletPassing,
          attributes.pokeCheck,
          attributes.stickSafety,
        ]),
        poise: averageAttributes([
          attributes.poise,
          attributes.consistency,
          attributes.stamina,
          attributes.durability,
        ]),
      },
    };
  }

  const passingValues =
    position === 'C'
      ? [attributes.passing, attributes.puckControl, attributes.deking, attributes.faceoffs]
      : [attributes.passing, attributes.puckControl, attributes.deking];

  return {
    kind: 'skater',
    keys: SKATER_KEYS,
    values: {
      skating: averageAttributes([
        attributes.speed,
        attributes.acceleration,
        attributes.agility,
        attributes.balance,
      ]),
      shooting: averageAttributes([
        attributes.wristShot,
        attributes.slapShot,
        attributes.accuracy,
        attributes.finishing,
      ]),
      passing: averageAttributes(passingValues),
      defense: averageAttributes([
        attributes.stickChecking,
        attributes.shotBlocking,
        attributes.defensivePositioning,
        attributes.pkAwareness,
      ]),
      physical: averageAttributes([
        attributes.strength,
        attributes.bodyChecking,
        attributes.stamina,
        attributes.durability,
      ]),
      iq: averageAttributes([
        attributes.offensiveAwareness,
        attributes.poise,
        attributes.discipline,
        attributes.workRate,
      ]),
    },
  };
}

type SkaterWeightMap = Partial<Record<keyof SkaterAttributes, number>>;
type GoalieWeightMap = Partial<Record<keyof GoalieAttributes, number>>;

const SKATER_ROLE_WEIGHTS: Record<ForwardRole | DefenseRole, SkaterWeightMap> = {
  SNP: {
    wristShot: 4.5,
    finishing: 4.5,
    accuracy: 4.2,
    offensiveAwareness: 3.8,
    slapShot: 2.5,
    acceleration: 2.5,
    speed: 2.4,
    puckControl: 2.0,
    deking: 1.8,
    agility: 1.6,
    poise: 1.5,
    passing: 1.2,
    balance: 1.0,
    stamina: 0.8,
    stickChecking: 0.3,
    defensivePositioning: 0.3,
  },
  PLM: {
    passing: 4.8,
    offensiveAwareness: 4.4,
    puckControl: 4.0,
    deking: 3.2,
    agility: 2.8,
    poise: 2.6,
    speed: 2.4,
    acceleration: 2.4,
    wristShot: 1.4,
    accuracy: 1.4,
    balance: 1.2,
    faceoffs: 1.2,
    stickChecking: 0.8,
    defensivePositioning: 0.8,
  },
  PWF: {
    strength: 4.2,
    bodyChecking: 3.8,
    finishing: 3.8,
    balance: 3.4,
    wristShot: 2.8,
    accuracy: 2.4,
    offensiveAwareness: 2.4,
    puckControl: 2.0,
    workRate: 2.2,
    stamina: 1.8,
    speed: 1.6,
    acceleration: 1.5,
    slapShot: 1.5,
    defensivePositioning: 1.0,
  },
  TWF: {
    defensivePositioning: 3.2,
    stickChecking: 3.0,
    offensiveAwareness: 2.8,
    passing: 2.6,
    speed: 2.5,
    acceleration: 2.4,
    workRate: 2.6,
    poise: 2.2,
    pkAwareness: 2.4,
    puckControl: 2.2,
    wristShot: 2.0,
    accuracy: 2.0,
    finishing: 1.8,
    faceoffs: 1.6,
    stamina: 1.6,
    balance: 1.5,
  },
  GRN: {
    bodyChecking: 4.0,
    workRate: 3.8,
    stickChecking: 3.6,
    pkAwareness: 3.4,
    defensivePositioning: 3.2,
    shotBlocking: 3.2,
    strength: 3.2,
    stamina: 2.6,
    durability: 2.2,
    balance: 2.0,
    speed: 1.6,
    acceleration: 1.6,
    discipline: 1.4,
    finishing: 0.8,
  },
  OFD: {
    offensiveAwareness: 4.0,
    passing: 3.8,
    puckControl: 3.2,
    agility: 3.2,
    speed: 2.8,
    acceleration: 2.8,
    slapShot: 2.8,
    wristShot: 2.4,
    accuracy: 2.4,
    deking: 2.0,
    poise: 1.6,
    defensivePositioning: 1.5,
    stickChecking: 1.5,
    balance: 1.2,
  },
  TWD: {
    defensivePositioning: 3.6,
    stickChecking: 3.4,
    passing: 3.0,
    agility: 2.5,
    speed: 2.4,
    poise: 2.4,
    shotBlocking: 2.4,
    pkAwareness: 2.2,
    strength: 2.2,
    balance: 2.0,
    offensiveAwareness: 2.0,
    puckControl: 2.0,
    slapShot: 1.6,
    stamina: 1.8,
  },
  DFD: {
    defensivePositioning: 4.5,
    stickChecking: 4.0,
    shotBlocking: 4.0,
    pkAwareness: 3.0,
    strength: 3.2,
    bodyChecking: 2.8,
    poise: 2.2,
    discipline: 1.8,
    balance: 1.5,
    stamina: 1.2,
    workRate: 1.2,
    durability: 1.0,
    passing: 1.0,
    speed: 0.8,
    agility: 0.8,
    slapShot: 0.2,
    wristShot: 0.15,
  },
};

const GOALIE_ROLE_WEIGHTS: Record<GoalieRole, GoalieWeightMap> = {
  HYB: {
    glove: 3.2,
    blocker: 3.0,
    lowCoverage: 3.2,
    deflectionReaction: 2.8,
    angles: 3.4,
    creaseDepth: 3.0,
    crossIceReading: 3.0,
    screenVision: 2.6,
    reboundAbsorb: 3.0,
    freezePuck: 2.4,
    secondSave: 2.6,
    slotControl: 2.6,
    lateralMovement: 3.2,
    recovery: 3.0,
    agility: 2.8,
    balance: 2.2,
    poise: 3.0,
    consistency: 2.8,
    stamina: 1.6,
    outletPassing: 1.0,
  },
  BTF: {
    lowCoverage: 4.0,
    angles: 3.8,
    creaseDepth: 3.6,
    reboundAbsorb: 3.6,
    screenVision: 3.2,
    slotControl: 3.0,
    balance: 2.8,
    glove: 2.6,
    blocker: 2.6,
    consistency: 3.0,
    poise: 2.8,
    lateralMovement: 2.6,
    recovery: 2.4,
    freezePuck: 2.4,
  },
  ATH: {
    lateralMovement: 4.0,
    glove: 3.8,
    blocker: 3.4,
    recovery: 3.8,
    secondSave: 3.6,
    agility: 3.6,
    deflectionReaction: 3.2,
    crossIceReading: 3.0,
    poise: 2.8,
    lowCoverage: 2.6,
    angles: 2.4,
    pokeCheck: 1.6,
    outletPassing: 1.4,
  },
};

export function computePlayerOvr(
  position: PlayerPosition,
  role: PlayerRole,
  attributes: SkaterAttributes | GoalieAttributes,
): number {
  if (isGoalieAttributes(position, attributes)) {
    const goalieRole: GoalieRole =
      role === 'HYB' || role === 'BTF' || role === 'ATH' ? role : 'HYB';
    const weights = GOALIE_ROLE_WEIGHTS[goalieRole];
    let weightedSum = 0;
    let totalWeight = 0;
    for (const [key, weight] of Object.entries(weights) as Array<
      [keyof GoalieAttributes, number]
    >) {
      weightedSum += clampAttribute(attributes[key]) * weight;
      totalWeight += weight;
    }
    return totalWeight > 0 ? clampAttribute(weightedSum / totalWeight) : 50;
  }

  const skaterRole: ForwardRole | DefenseRole =
    role === 'HYB' || role === 'BTF' || role === 'ATH' ? 'TWF' : role;
  const weights = SKATER_ROLE_WEIGHTS[skaterRole];
  let weightedSum = 0;
  let totalWeight = 0;

  for (const [key, weight] of Object.entries(weights) as Array<
    [keyof SkaterAttributes, number]
  >) {
    const effectiveWeight =
      key === 'faceoffs' && position === 'C' ? weight + 1.4 : weight;
    weightedSum += clampAttribute(attributes[key]) * effectiveWeight;
    totalWeight += effectiveWeight;
  }

  return totalWeight > 0 ? clampAttribute(weightedSum / totalWeight) : 50;
}

export function resolveMaterialRarity(
  ovr: number,
  age: number,
  leagueTier: LeagueTier,
): MaterialRarity {
  const safeOvr = clampAttribute(ovr);
  if (safeOvr >= 86) return 'ELITE';
  if (safeOvr >= 80) return 'IMPACT';
  if (leagueTier === 'JUNIOR' || (age <= 19 && safeOvr < 74)) return 'PROSPECT';
  return 'STANDARD';
}

export function resolveCardVisualSurface(
  rarity: MaterialRarity,
  activeMilestone?: MilestoneEdition,
): CardVisualSurface {
  if (activeMilestone === 'PLAYOFF_HERO') return 'PLAYOFF_HERO';
  if (activeMilestone === 'NATIONAL_CREST') return 'NATIONAL_CREST';
  return rarity;
}

export function potentialCeilingToCapsules(potentialCeiling: number): 1 | 2 | 3 | 4 | 5 {
  const safe = clampAttribute(potentialCeiling);
  if (safe >= 90) return 5;
  if (safe >= 84) return 4;
  if (safe >= 78) return 3;
  if (safe >= 72) return 2;
  return 1;
}
