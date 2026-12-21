import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { PlayerCard } from '../PlayerCard';
import type { GoaliePlayer, SkaterPlayer } from '../../../engine';

const sampleSkater: SkaterPlayer = {
  id: 'p-vrana-88',
  firstName: 'Lukáš',
  lastName: 'Vrána',
  jerseyNumber: 88,
  age: 17,
  nationality: 'CZE',
  handedness: 'L',
  heightCm: 183,
  weightKg: 80,
  leagueTier: 'JUNIOR',
  playingTeamId: 'royals',
  proRightsTeamId: null,
  position: 'RW',
  role: 'SNP',
  potentialCeiling: 89,
  morale: 95,
  stamina: 92,
  trainingFocus: 'SKATING',
  contract: {
    type: 'JUNIOR',
    salaryUsd: 0,
    yearsRemaining: 2,
  },
  cardSerial: 'J01 · 088',
  milestoneEditions: [],
  scouting: {
    isFullyScouted: true,
    potentialCeilingRange: [86, 91],
  },
  currentSeasonStats: {
    seasonLabel: 'J1',
    leagueTier: 'JUNIOR',
    teamId: 'royals',
    gamesPlayed: 38,
    goals: 26,
    assists: 21,
    plusMinus: 16,
    pim: 14,
    averageRating: 8.6,
  },
  attributes: {
    speed: 77,
    acceleration: 78,
    agility: 76,
    balance: 73,
    wristShot: 83,
    slapShot: 77,
    accuracy: 82,
    finishing: 81,
    passing: 73,
    puckControl: 74,
    deking: 70,
    faceoffs: 44,
    stickChecking: 61,
    shotBlocking: 58,
    defensivePositioning: 59,
    pkAwareness: 60,
    strength: 62,
    bodyChecking: 61,
    stamina: 65,
    durability: 64,
    offensiveAwareness: 78,
    poise: 74,
    discipline: 73,
    workRate: 76,
  },
};

const sampleGoalie: GoaliePlayer = {
  id: 'p-korhonen-30',
  firstName: 'Mikko',
  lastName: 'Korhonen',
  jerseyNumber: 30,
  age: 18,
  nationality: 'FIN',
  handedness: 'L',
  heightCm: 189,
  weightKg: 85,
  leagueTier: 'JUNIOR',
  playingTeamId: 'royals',
  proRightsTeamId: null,
  position: 'G',
  role: 'HYB',
  potentialCeiling: 88,
  morale: 94,
  stamina: 91,
  trainingFocus: 'GOALIE_REFLEXES',
  contract: {
    type: 'JUNIOR',
    salaryUsd: 0,
    yearsRemaining: 1,
  },
  cardSerial: 'J01 · 030',
  milestoneEditions: [],
  scouting: {
    isFullyScouted: true,
    potentialCeilingRange: [86, 90],
  },
  currentSeasonStats: {
    seasonLabel: 'J1',
    leagueTier: 'JUNIOR',
    teamId: 'royals',
    gamesPlayed: 29,
    goals: 0,
    assists: 1,
    plusMinus: 0,
    pim: 2,
    savePct: 92.4,
    gaa: 2.18,
    averageRating: 8.7,
  },
  attributes: {
    glove: 81,
    blocker: 79,
    lowCoverage: 80,
    deflectionReaction: 76,
    angles: 79,
    creaseDepth: 78,
    crossIceReading: 77,
    screenVision: 76,
    reboundAbsorb: 77,
    freezePuck: 78,
    secondSave: 75,
    slotControl: 76,
    lateralMovement: 78,
    recovery: 76,
    agility: 79,
    balance: 77,
    behindNet: 68,
    outletPassing: 67,
    pokeCheck: 70,
    stickSafety: 68,
    poise: 82,
    consistency: 80,
    stamina: 79,
    durability: 81,
  },
};

describe('PlayerCard — Radar & Jersey modes, 3D flip, 24 FM attributes & Scouting fog', () => {
  it('switches cleanly between Biometric Radar and Minimalist Jersey centerpiece modes', () => {
    const { rerender } = render(
      <PlayerCard
        player={sampleSkater}
        clubName="Kingston Royals U20"
        primaryColor="#2563EB"
        secondaryColor="#E0F2FE"
        language="cs"
        artMode="radar"
      />,
    );

    expect(screen.getByTestId('card-art-radar')).toBeInTheDocument();
    expect(screen.queryByTestId('card-art-jersey')).not.toBeInTheDocument();

    rerender(
      <PlayerCard
        player={sampleSkater}
        clubName="Kingston Royals U20"
        primaryColor="#2563EB"
        secondaryColor="#E0F2FE"
        language="cs"
        artMode="jersey"
      />,
    );

    expect(screen.getByTestId('card-art-jersey')).toBeInTheDocument();
    expect(screen.queryByTestId('card-art-radar')).not.toBeInTheDocument();
    expect(screen.getByText('VRÁNA')).toBeInTheDocument();
  });

  it('renders finalized C4 combined mode with radar and unified 44x44 corner crest & jersey badges', () => {
    render(
      <PlayerCard
        player={sampleSkater}
        clubName="Kingston Royals U20"
        clubCode="KIN"
        primaryColor="#2563EB"
        secondaryColor="#E0F2FE"
        language="cs"
        artMode="combined"
      />,
    );

    expect(screen.getByTestId('card-art-radar')).toBeInTheDocument();
    expect(screen.getByTestId('card-art-jersey')).toBeInTheDocument();

    const crestBadge = screen.getByTestId('corner-crest-badge');
    const jerseyBadge = screen.getByTestId('corner-jersey-badge');
    expect(crestBadge).toHaveClass('w-[44px]', 'h-[44px]');
    expect(jerseyBadge).toHaveClass('w-[44px]', 'h-[44px]');
    expect(crestBadge).toHaveTextContent('KIN');
  });

  it('flips 180deg on click and allows switching 24-attribute tabs & training focus without closing', () => {
    const onTrainingChange = vi.fn();

    render(
      <PlayerCard
        player={sampleSkater}
        clubName="Kingston Royals U20"
        primaryColor="#2563EB"
        secondaryColor="#E0F2FE"
        language="cs"
        artMode="radar"
        onTrainingFocusChange={onTrainingChange}
      />,
    );

    const cardRoot = screen.getByTestId('player-card-root');
    expect(cardRoot).toHaveAttribute('data-flipped', 'false');

    // Flip to back
    fireEvent.click(cardRoot);
    expect(cardRoot).toHaveAttribute('data-flipped', 'true');

    // Switch back-side attribute category tab to Shooting (Střelba) without closing flip
    const shootingTab = screen.getByTestId('attr-group-tab-shooting');
    fireEvent.click(shootingTab);
    expect(cardRoot).toHaveAttribute('data-flipped', 'true');
    expect(screen.getByText('Střela zápěstím')).toBeInTheDocument();
    expect(screen.getByText('Příklep')).toBeInTheDocument();

    // Change training focus select without closing flip
    const select = screen.getByTestId('training-focus-select');
    fireEvent.change(select, { target: { value: 'SHOOTING' } });
    fireEvent.click(select);
    expect(onTrainingChange).toHaveBeenCalledWith('p-vrana-88', 'SHOOTING');
    expect(cardRoot).toHaveAttribute('data-flipped', 'true');
  });

  it('renders goalie 6-axis labels in both cs and en', () => {
    const { rerender } = render(
      <PlayerCard
        player={sampleGoalie}
        clubName="Kingston Royals U20"
        primaryColor="#2563EB"
        secondaryColor="#E0F2FE"
        language="cs"
        artMode="jersey"
      />,
    );

    expect(screen.getAllByText('REF').length).toBeGreaterThan(0);
    expect(screen.getAllByText('POZ').length).toBeGreaterThan(0);
    expect(screen.getAllByText('KLID').length).toBeGreaterThan(0);

    rerender(
      <PlayerCard
        player={sampleGoalie}
        clubName="Kingston Royals U20"
        primaryColor="#2563EB"
        secondaryColor="#E0F2FE"
        language="en"
        artMode="jersey"
      />,
    );

    expect(screen.getAllByText('POS').length).toBeGreaterThan(0);
    expect(screen.getAllByText('POI').length).toBeGreaterThan(0);
  });

  it('hides exact OVR behind scouted range for unscouted U16 prospects', () => {
    const unscoutedProspect: SkaterPlayer = {
      ...sampleSkater,
      id: 'p-novotny-16',
      firstName: 'Matěj',
      lastName: 'Novotný',
      age: 16,
      scouting: {
        isFullyScouted: false,
        ovrRange: [63, 67],
        potentialCapsulesRange: [3, 5],
        potentialCeilingRange: [80, 91],
      },
    };

    render(
      <PlayerCard
        player={unscoutedProspect}
        clubName="U16 Tryout Camp"
        primaryColor="#0284C7"
        secondaryColor="#E0F2FE"
        language="cs"
        artMode="radar"
      />,
    );

    expect(screen.getByTestId('card-ovr-display')).toHaveTextContent('63–67');
  });

  it('gates pointer-events and aria-hidden strictly between front and back faces on flip', () => {
    render(
      <PlayerCard
        player={sampleSkater}
        clubName="Kingston Royals U20"
        primaryColor="#2563EB"
        secondaryColor="#E0F2FE"
        language="cs"
        artMode="radar"
      />,
    );

    const cardRoot = screen.getByTestId('player-card-root');
    const frontFace = screen.getByTestId('card-face-front');
    const backFace = screen.getByTestId('card-face-back');

    expect(frontFace).toHaveClass('pointer-events-auto');
    expect(frontFace).toHaveAttribute('aria-hidden', 'false');
    expect(backFace).toHaveClass('pointer-events-none');
    expect(backFace).toHaveAttribute('aria-hidden', 'true');

    fireEvent.click(cardRoot);

    expect(cardRoot).toHaveAttribute('data-flipped', 'true');
    expect(frontFace).toHaveClass('pointer-events-none');
    expect(frontFace).toHaveAttribute('aria-hidden', 'true');
    expect(backFace).toHaveClass('pointer-events-auto');
    expect(backFace).toHaveAttribute('aria-hidden', 'false');
  });

  it('jumps directly to Shooting attributes when clicking STŘ on the front strip and switches tabs on back', () => {
    render(
      <PlayerCard
        player={sampleSkater}
        clubName="Kingston Royals U20"
        primaryColor="#2563EB"
        secondaryColor="#E0F2FE"
        language="cs"
        artMode="radar"
      />,
    );

    const cardRoot = screen.getByTestId('player-card-root');
    const frontShootingBtn = screen.getByTestId('front-metric-btn-shooting');

    fireEvent.click(frontShootingBtn);
    expect(cardRoot).toHaveAttribute('data-flipped', 'true');
    expect(screen.getByText('Střela zápěstím')).toBeInTheDocument();
    expect(screen.getByText('Příklep')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('attr-group-tab-passing'));
    expect(cardRoot).toHaveAttribute('data-flipped', 'true');
    expect(screen.getByText('Přihrávka')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('attr-group-tab-defense'));
    expect(cardRoot).toHaveAttribute('data-flipped', 'true');
    expect(screen.getByText('Odebírání puku')).toBeInTheDocument();
  });
});
