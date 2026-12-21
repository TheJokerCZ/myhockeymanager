import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import App from '../App';
import { usePreferencesStore } from '../store/usePreferencesStore';

describe('App — Phase 1 Arctic Ceramic Workbench', () => {
  beforeEach(() => {
    localStorage.clear();
    usePreferencesStore.setState({
      language: 'cs',
      cardArtMode: 'combined',
      selectedClubId: 'royals',
    });
  });

  it('defaults to combined C4 mode and allows global live switching across Radar + Dres, Biometrický radar, Minimalistický dres, and CZ/EN', () => {
    render(<App />);

    expect(screen.getAllByTestId('card-art-radar').length).toBeGreaterThan(0);
    expect(screen.getAllByTestId('card-art-jersey').length).toBeGreaterThan(0);
    expect(screen.getAllByTestId('corner-crest-badge').length).toBeGreaterThan(0);
    expect(screen.getAllByTestId('corner-jersey-badge').length).toBeGreaterThan(0);

    fireEvent.click(screen.getByTestId('toggle-art-radar'));
    expect(screen.getAllByTestId('card-art-radar').length).toBeGreaterThan(0);
    expect(screen.queryByTestId('card-art-jersey')).not.toBeInTheDocument();

    fireEvent.click(screen.getByTestId('toggle-art-jersey'));
    expect(screen.getAllByTestId('card-art-jersey').length).toBeGreaterThan(0);
    expect(screen.queryByTestId('card-art-radar')).not.toBeInTheDocument();

    fireEvent.click(screen.getByTestId('toggle-art-combined'));
    expect(screen.getAllByTestId('card-art-radar').length).toBeGreaterThan(0);
    expect(screen.getAllByTestId('card-art-jersey').length).toBeGreaterThan(0);

    // Switch language CZ -> EN
    fireEvent.click(screen.getByTestId('toggle-language-btn'));
    expect(screen.getByText('Player Card Inspector')).toBeInTheDocument();
    expect(screen.getByTestId('toggle-art-combined')).toHaveTextContent('Radar + Jersey');
  });

  it('filters players by position and updates the 24-attribute matrix when selecting a player', () => {
    render(<App />);

    // Filter to Goalies
    fireEvent.click(screen.getByTestId('filter-pos-G'));
    expect(screen.getAllByText('Tomáš Kovář').length).toBeGreaterThan(0);

    // Inspector shows Goalie 24-attribute matrix groups (Lapačka)
    expect(screen.getAllByText('Lapačka').length).toBeGreaterThan(0);
  });

  it('switches to Career Cards tab and displays all 5 proposals', () => {
    render(<App />);

    fireEvent.click(screen.getByTestId('view-tab-career'));
    expect(screen.getByTestId('career-proposals-section')).toBeInTheDocument();
    expect(screen.getByText('Swiss Editorial Color-Block')).toBeInTheDocument();
    expect(screen.getByText('Arctic Ceramic Minimal')).toBeInTheDocument();
    expect(screen.getByText('Kinetic Diagonal Poster')).toBeInTheDocument();
    expect(screen.getByText('Championship Prism Edition')).toBeInTheDocument();
    expect(screen.getByText('National Heritage (Brankář)')).toBeInTheDocument();
  });

  it('switches to Attribute Styles tab and renders C4/C5/C6 Radar-Hero corner cards, C1/C2/C3, and all 5 archived proposals', () => {
    render(<App />);

    fireEvent.click(screen.getByTestId('view-tab-attr-proposals'));
    expect(screen.getByTestId('attribute-proposals-section')).toBeInTheDocument();
    const combinedShowcase = screen.getByTestId('combined-c-showcase');
    expect(combinedShowcase).toBeInTheDocument();
    expect(screen.getByText('Radar + Logo a mini dres dole')).toBeInTheDocument();
    expect(screen.getByText('Radar + Diagonální rohy')).toBeInTheDocument();
    expect(screen.getByText('Radar + Logo a mini dres nahoře')).toBeInTheDocument();
    expect(screen.getByText('Split Telemetry (50 / 50)')).toBeInTheDocument();
    expect(screen.getByText('Hero Dres + Radar modul')).toBeInTheDocument();
    expect(screen.getByText('Prostorová vrstva (Dres v radaru)')).toBeInTheDocument();

    // All 6 combined cards (C4-C6 + C1-C3) render BOTH jersey and radar simultaneously
    expect(combinedShowcase.querySelectorAll('[data-testid="card-art-jersey"]')).toHaveLength(6);
    expect(combinedShowcase.querySelectorAll('[data-testid="card-art-radar"]')).toHaveLength(6);

    expect(screen.getByText('Horizon Ribbon')).toBeInTheDocument();
    expect(screen.getByText('Left Identity Spine')).toBeInTheDocument();
    expect(screen.getByText('Corner Glass Prism')).toBeInTheDocument();
    expect(screen.getByText('Tinted Club Header')).toBeInTheDocument();
    expect(screen.getByText('Dual-Tone Aura & OVR Badge')).toBeInTheDocument();

    // 6 combined + 5 archived in combined/radar mode = 11 radar total
    expect(screen.getAllByTestId('card-art-radar')).toHaveLength(11);
    fireEvent.click(screen.getByTestId('toggle-art-radar'));
    expect(screen.getAllByTestId('card-art-radar')).toHaveLength(11);
    fireEvent.click(screen.getByTestId('toggle-art-jersey'));
    // 6 combined + 5 archived in jersey mode = 11 jersey total
    expect(screen.getAllByTestId('card-art-jersey')).toHaveLength(11);
  });
});
