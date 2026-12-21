export interface ClubThemePreview {
  id: string;
  code: string;
  name: string;
  leagueCs: string;
  leagueEn: string;
  primaryColor: string;
  secondaryColor: string;
}

export const PREVIEW_CLUBS: readonly ClubThemePreview[] = [
  {
    id: 'royals',
    code: 'KIN',
    name: 'Kingston Royals U20',
    leagueCs: 'Juniorská liga · Rok J1 · Profi svět zmrazen',
    leagueEn: 'Junior League · Year J1 · Pro world frozen',
    primaryColor: '#2563EB',
    secondaryColor: '#E0F2FE',
  },
  {
    id: 'bears',
    code: 'PRV',
    name: 'Providence Bears',
    leagueCs: 'Farmářská liga · Profi sezóna 1',
    leagueEn: 'Farm League · Pro Season 1',
    primaryColor: '#D97706',
    secondaryColor: '#FEF3C7',
  },
  {
    id: 'grizzlies',
    code: 'BOS',
    name: 'Boston Grizzlies',
    leagueCs: 'Hlavní liga · Atlantická divize',
    leagueEn: 'Pro League · Atlantic Division',
    primaryColor: '#0D9488',
    secondaryColor: '#CCFBF1',
  },
  {
    id: 'demons',
    code: 'NJD',
    name: 'New Jersey Demons',
    leagueCs: 'Hlavní liga · Metropolitní divize',
    leagueEn: 'Pro League · Metropolitan Division',
    primaryColor: '#E11D48',
    secondaryColor: '#FFE4E6',
  },
  {
    id: 'cze',
    code: 'CZE',
    name: 'Česká republika',
    leagueCs: 'Světový šampionát · Po klubovém play-off',
    leagueEn: 'World Championship · Post-club playoffs',
    primaryColor: '#1D4ED8',
    secondaryColor: '#FEE2E2',
  },
];
