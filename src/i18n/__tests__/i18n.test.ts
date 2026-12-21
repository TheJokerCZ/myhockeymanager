import { beforeEach, describe, expect, it } from 'vitest';
import { getDictionary } from '../index';
import { usePreferencesStore } from '../../store/usePreferencesStore';

function collectLeafEntries(obj: Record<string, unknown>, prefix = ''): Array<[string, string]> {
  const result: Array<[string, string]> = [];
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object') {
      result.push(...collectLeafEntries(value as Record<string, unknown>, path));
    } else {
      result.push([path, String(value ?? '')]);
    }
  }
  return result;
}

describe('i18n — bilingual CZ + EN dictionary parity & card labels', () => {
  it('provides non-empty matching keys across cs and en dictionaries', () => {
    const cs = getDictionary('cs');
    const en = getDictionary('en');

    const csEntries = collectLeafEntries(cs as unknown as Record<string, unknown>);
    const enEntries = collectLeafEntries(en as unknown as Record<string, unknown>);

    expect(csEntries.map(([k]) => k)).toEqual(enEntries.map(([k]) => k));
    for (const [, val] of csEntries) {
      expect(val.trim().length).toBeGreaterThan(0);
    }
    for (const [, val] of enEntries) {
      expect(val.trim().length).toBeGreaterThan(0);
    }
  });

  it('returns exact skater and goalie 6-axis card abbreviations in cs and en', () => {
    const cs = getDictionary('cs');
    const en = getDictionary('en');

    expect(cs.skaterSummaryShort).toEqual({
      skating: 'BRU',
      shooting: 'STŘ',
      passing: 'PŘI',
      defense: 'OBR',
      physical: 'FYZ',
      iq: 'IQ',
    });

    expect(en.skaterSummaryShort).toEqual({
      skating: 'SKT',
      shooting: 'SHT',
      passing: 'PAS',
      defense: 'DEF',
      physical: 'PHY',
      iq: 'IQ',
    });

    expect(cs.goalieSummaryShort).toEqual({
      reflexes: 'REF',
      positioning: 'POZ',
      rebounds: 'KRO',
      movement: 'POH',
      puckhandling: 'ROZ',
      poise: 'KLID',
    });

    expect(en.goalieSummaryShort).toEqual({
      reflexes: 'REF',
      positioning: 'POS',
      rebounds: 'REB',
      movement: 'MOV',
      puckhandling: 'PCK',
      poise: 'POI',
    });
  });
});

describe('usePreferencesStore — cardArtMode (combined / radar / jersey) & language switching', () => {
  beforeEach(() => {
    localStorage.clear();
    usePreferencesStore.setState({
      language: 'cs',
      cardArtMode: 'combined',
      selectedClubId: 'royals',
    });
  });

  it('switches permanently between Combined C4, Biometric Radar, and Minimalist Jersey modes and toggles CZ/EN', () => {
    expect(usePreferencesStore.getState().cardArtMode).toBe('combined');

    usePreferencesStore.getState().setCardArtMode('jersey');
    expect(usePreferencesStore.getState().cardArtMode).toBe('jersey');

    usePreferencesStore.getState().setCardArtMode('radar');
    expect(usePreferencesStore.getState().cardArtMode).toBe('radar');

    usePreferencesStore.getState().setCardArtMode('combined');
    expect(usePreferencesStore.getState().cardArtMode).toBe('combined');

    usePreferencesStore.getState().toggleLanguage();
    expect(usePreferencesStore.getState().language).toBe('en');

    usePreferencesStore.getState().toggleLanguage();
    expect(usePreferencesStore.getState().language).toBe('cs');
  });
});
