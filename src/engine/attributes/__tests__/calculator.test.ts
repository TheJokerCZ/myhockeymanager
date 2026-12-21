import { describe, expect, it } from 'vitest';
import {
  clampAttribute,
  computeCardSummaryMetrics,
  computePlayerOvr,
  potentialCeilingToCapsules,
  resolveCardVisualSurface,
  resolveMaterialRarity,
} from '../calculator';
import type { GoalieAttributes, SkaterAttributes } from '../../types/player';

const baseSkaterAttributes: SkaterAttributes = {
  speed: 75,
  acceleration: 75,
  agility: 75,
  balance: 75,
  wristShot: 75,
  slapShot: 75,
  accuracy: 75,
  finishing: 75,
  passing: 75,
  puckControl: 75,
  deking: 75,
  faceoffs: 75,
  stickChecking: 75,
  shotBlocking: 75,
  defensivePositioning: 75,
  pkAwareness: 75,
  strength: 75,
  bodyChecking: 75,
  stamina: 75,
  durability: 75,
  offensiveAwareness: 75,
  poise: 75,
  discipline: 75,
  workRate: 75,
};

const baseGoalieAttributes: GoalieAttributes = {
  glove: 82,
  blocker: 80,
  lowCoverage: 84,
  deflectionReaction: 78,
  angles: 83,
  creaseDepth: 81,
  crossIceReading: 79,
  screenVision: 77,
  reboundAbsorb: 80,
  freezePuck: 82,
  secondSave: 78,
  slotControl: 80,
  lateralMovement: 84,
  recovery: 82,
  agility: 83,
  balance: 79,
  behindNet: 70,
  outletPassing: 68,
  pokeCheck: 72,
  stickSafety: 70,
  poise: 85,
  consistency: 83,
  stamina: 80,
  durability: 84,
};

describe('calculator — attribute clamping & 6-axis card summaries', () => {
  it('clamps negative, zero, over-99, fractional, and NaN values into 1..99 integers', () => {
    expect(clampAttribute(-15)).toBe(1);
    expect(clampAttribute(0)).toBe(1);
    expect(clampAttribute(140)).toBe(99);
    expect(clampAttribute(82.6)).toBe(83);
    expect(clampAttribute(Number.NaN)).toBe(1);
  });

  it('excludes faceoffs from passing summary for wingers/defensemen while including it for centers', () => {
    const playmakingWinger: SkaterAttributes = {
      ...baseSkaterAttributes,
      passing: 86,
      puckControl: 86,
      deking: 86,
      faceoffs: 32,
    };

    const wingerSummary = computeCardSummaryMetrics('RW', playmakingWinger);
    const centerSummary = computeCardSummaryMetrics('C', playmakingWinger);

    expect(wingerSummary.kind).toBe('skater');
    if (wingerSummary.kind === 'skater' && centerSummary.kind === 'skater') {
      expect(wingerSummary.values.passing).toBe(86);
      expect(centerSummary.values.passing).toBe(73);
    }
  });

  it('computes goalie 6-axis summary metrics for position G', () => {
    const summary = computeCardSummaryMetrics('G', baseGoalieAttributes);
    expect(summary.kind).toBe('goalie');
    if (summary.kind === 'goalie') {
      expect(summary.keys).toEqual([
        'reflexes',
        'positioning',
        'rebounds',
        'movement',
        'puckhandling',
        'poise',
      ]);
      expect(summary.values.reflexes).toBe(81);
      expect(summary.values.puckhandling).toBe(70);
      expect(summary.values.poise).toBe(83);
    }
  });
});

describe('calculator — role-weighted OVR, rarity tiers & potential capsules', () => {
  it('rewards a pure Defensive Defenseman (DFD) with high defense & physicality despite low shooting', () => {
    const shutdownDefender: SkaterAttributes = {
      ...baseSkaterAttributes,
      wristShot: 50,
      slapShot: 54,
      accuracy: 52,
      finishing: 48,
      deking: 58,
      offensiveAwareness: 60,
      stickChecking: 89,
      shotBlocking: 90,
      defensivePositioning: 91,
      pkAwareness: 88,
      strength: 89,
      bodyChecking: 87,
      poise: 85,
      discipline: 86,
    };

    const dfdOvr = computePlayerOvr('RD', 'DFD', shutdownDefender);
    const ofdOvr = computePlayerOvr('RD', 'OFD', shutdownDefender);

    expect(dfdOvr).toBeGreaterThanOrEqual(83);
    expect(dfdOvr - ofdOvr).toBeGreaterThanOrEqual(6);
  });

  it('rewards a Sniper (SNP) with elite shooting higher than as a Grinder (GRN)', () => {
    const pureSniper: SkaterAttributes = {
      ...baseSkaterAttributes,
      wristShot: 95,
      slapShot: 90,
      accuracy: 94,
      finishing: 93,
      offensiveAwareness: 91,
      speed: 88,
      acceleration: 89,
      stickChecking: 58,
      shotBlocking: 52,
      bodyChecking: 56,
      pkAwareness: 54,
    };

    const snpOvr = computePlayerOvr('RW', 'SNP', pureSniper);
    const grnOvr = computePlayerOvr('RW', 'GRN', pureSniper);

    expect(snpOvr).toBeGreaterThanOrEqual(87);
    expect(snpOvr).toBeGreaterThan(grnOvr + 6);
  });

  it('computes goalie OVR cleanly within 1..99', () => {
    const goalieOvr = computePlayerOvr('G', 'HYB', baseGoalieAttributes);
    expect(goalieOvr).toBeGreaterThanOrEqual(79);
    expect(goalieOvr).toBeLessThanOrEqual(84);
  });

  it('resolves material rarity, visual surface overrides, and 5-capsule potential levels', () => {
    expect(resolveMaterialRarity(69, 17, 'JUNIOR')).toBe('PROSPECT');
    expect(resolveMaterialRarity(77, 22, 'FARM')).toBe('STANDARD');
    expect(resolveMaterialRarity(84, 21, 'PRO')).toBe('IMPACT');
    expect(resolveMaterialRarity(93, 26, 'PRO')).toBe('ELITE');

    expect(resolveCardVisualSurface('ELITE', 'PLAYOFF_HERO')).toBe('PLAYOFF_HERO');
    expect(resolveCardVisualSurface('IMPACT', 'NATIONAL_CREST')).toBe('NATIONAL_CREST');
    expect(resolveCardVisualSurface('PROSPECT', 'JUNIOR_CHAMPION')).toBe('PROSPECT');

    expect(potentialCeilingToCapsules(68)).toBe(1);
    expect(potentialCeilingToCapsules(75)).toBe(2);
    expect(potentialCeilingToCapsules(81)).toBe(3);
    expect(potentialCeilingToCapsules(87)).toBe(4);
    expect(potentialCeilingToCapsules(93)).toBe(5);
  });
});
