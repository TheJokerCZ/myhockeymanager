import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CardArtMode, SupportedLanguage } from '../i18n';

export interface PreferencesState {
  language: SupportedLanguage;
  cardArtMode: CardArtMode;
  selectedClubId: string;
  setLanguage: (language: SupportedLanguage) => void;
  toggleLanguage: () => void;
  setCardArtMode: (mode: CardArtMode) => void;
  setSelectedClubId: (clubId: string) => void;
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      language: 'cs',
      cardArtMode: 'combined',
      selectedClubId: 'royals',
      setLanguage: (language) => set({ language }),
      toggleLanguage: () =>
        set((state) => ({ language: state.language === 'cs' ? 'en' : 'cs' })),
      setCardArtMode: (cardArtMode) => set({ cardArtMode }),
      setSelectedClubId: (selectedClubId) => set({ selectedClubId }),
    }),
    {
      name: 'hm-preferences-v1',
    },
  ),
);
