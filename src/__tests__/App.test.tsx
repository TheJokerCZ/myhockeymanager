import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import App from '../App';
import { useGameStore } from '../store/useGameStore';
import { usePreferencesStore } from '../store/usePreferencesStore';

describe('App — FM27 Desktop Hockey Manager', () => {
  beforeEach(() => {
    localStorage.clear();
    usePreferencesStore.setState({
      language: 'cs',
      cardArtMode: 'combined',
      selectedClubId: 'royals',
    });
    useGameStore.setState({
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
      activeClubId: 'oilmen',
      selectedPlayerId: 'p-mcdairmid-97',
      dayOffset: 0,
      searchOpen: false,
      toastMessage: null,
    });
  });

  it('renders Main Menu and enters the FM27 dual-tier shell across all 7 primary sections', () => {
    render(<App />);

    expect(screen.getByText('HM27')).toBeInTheDocument();
    expect(screen.getByTestId('menu-load-latest-btn')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('menu-load-latest-btn'));
    expect(screen.getByTestId('nav-primary-portal')).toBeInTheDocument();
    expect(screen.getByText(/Příští utkání/i)).toBeInTheDocument();

    // Switch portal folders
    fireEvent.click(screen.getByTestId('nav-sub-portal-inbox'));
    expect(screen.getAllByText('Doručená pošta').length).toBeGreaterThanOrEqual(2);

    fireEvent.click(screen.getByTestId('nav-sub-portal-calendar'));
    expect(screen.getByText(/Rozpis zápasů/i)).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('nav-sub-portal-league'));
    expect(screen.getByTestId('league-view-playoffs')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('league-view-playoffs'));
    expect(screen.getByText(/Pavouk vyřazovacích sérií/i)).toBeInTheDocument();

    // Training
    fireEvent.click(screen.getByTestId('nav-primary-training'));
    expect(screen.getByText(/Taktická efektivita týmu/i)).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('nav-sub-training-individual'));
    expect(screen.getByText(/hodnocení tréninku/i)).toBeInTheDocument();

    // Scouting & Market
    fireEvent.click(screen.getByTestId('nav-primary-scouting'));
    expect(screen.getByText(/Sledovaní mladí hráči/i)).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('nav-sub-scouting-trades'));
    expect(screen.getByText(/Ochota AI GM přijmout/i)).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('nav-sub-scouting-draft'));
    expect(screen.getByTestId('market-sub-draft')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('market-sub-draft'));
    expect(screen.getAllByText('Draftovat').length).toBeGreaterThan(0);

    // Club
    fireEvent.click(screen.getByTestId('nav-primary-club'));
    expect(screen.getByText(/Platový strop ligy/i)).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('nav-sub-club-facilities'));
    expect(screen.getByText(/Trenérský štáb/i)).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('nav-sub-club-trophies'));
    expect(screen.getByText(/12 klubových titulů/i)).toBeInTheDocument();
  });

  it('switches distinct Tactics formation boards for 5v5, PP, PK, and 3v3 OT', () => {
    render(<App />);
    fireEvent.click(screen.getByTestId('menu-load-latest-btn'));
    fireEvent.click(screen.getByTestId('nav-primary-tactics'));

    expect(screen.getByTestId('tactics-board-5v5')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('tactics-mode-pp'));
    expect(screen.getByTestId('tactics-board-pp')).toBeInTheDocument();
    expect(screen.getAllByText(/Deštník 1-3-1/i).length).toBe(2);

    fireEvent.click(screen.getByTestId('tactics-mode-pk'));
    expect(screen.getByTestId('tactics-board-pk')).toBeInTheDocument();
    expect(screen.getAllByText(/Obranný čtverec/i).length).toBe(2);

    fireEvent.click(screen.getByTestId('tactics-mode-ot'));
    expect(screen.getByTestId('tactics-board-ot')).toBeInTheDocument();
    expect(screen.getByText(/Pořadí pro samostatné nájezdy/i)).toBeInTheDocument();
  });

  it('verifies Player Profile Per-60 filters, bottom widget Sezónní/Kariérní switch, Goalie attributes, and Roster views', () => {
    render(<App />);
    fireEvent.click(screen.getByTestId('menu-load-latest-btn'));
    fireEvent.click(screen.getByTestId('nav-primary-squad'));

    // Per-60 sample filter
    fireEvent.click(screen.getByTestId('player-sub-per60'));
    expect(screen.getByTestId('profile-biometric-radar')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('per60-sample-last10'));
    expect(screen.getByText(/Aktivní vzorek: LAST10/i)).toBeInTheDocument();

    // Bottom Stats Widget Sezónní <-> Kariérní
    fireEvent.click(screen.getByTestId('stats-widget-career'));
    expect(screen.getByText(/26–27/i)).toBeInTheDocument();

    // Switch to Roster view & filter Goalies
    fireEvent.click(screen.getByTestId('nav-sub-squad-roster'));
    fireEvent.click(screen.getByTestId('filter-pos-G'));
    expect(screen.getAllByText(/Tomáš Kovář/i).length).toBeGreaterThan(0);

    fireEvent.click(screen.getByTestId('roster-view-contracts'));
    expect(screen.getByText('ONE_WAY')).toBeInTheDocument();
  });

  it('supports Matchday live 6v5 goalie pull, Intermission, and Post-Match summary', () => {
    render(<App />);
    fireEvent.click(screen.getByTestId('menu-load-latest-btn'));
    fireEvent.click(screen.getByTestId('primary-cta-btn'));

    expect(screen.getByTestId('live-2d-rink')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('toggle-pull-goalie-btn'));
    expect(screen.getByText('6v5 EN')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('nav-sub-match-intermission'));
    expect(screen.getByText('xG Graph Story')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('nav-sub-match-postmatch'));
    expect(screen.getByText(/Tři hvězdy utkání/i)).toBeInTheDocument();
  });

  it('preserves Phase-1 Card Lab with Attribute Proposals and Career Cards inside Album & Svět', () => {
    render(<App />);
    fireEvent.click(screen.getByTestId('menu-load-latest-btn'));
    fireEvent.click(screen.getByTestId('nav-primary-album'));
    fireEvent.click(screen.getByTestId('nav-sub-album-cardlab'));

    fireEvent.click(screen.getByTestId('cardlab-tab-attr'));
    expect(screen.getByTestId('attribute-proposals-section')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('cardlab-tab-career'));
    expect(screen.getByTestId('career-proposals-section')).toBeInTheDocument();
  });
});
