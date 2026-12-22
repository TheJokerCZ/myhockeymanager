import { describe, expect, it } from 'vitest';
import { NATION_CODES } from '../../types/player';
import type { PlayerPosition } from '../../types/player';
import {
  computeAppearanceSignature,
  generatePlayerAppearance,
} from '../generator';

describe('appearance generator — unique cartoon player identities', () => {
  it('generates deterministic appearance for the same player seed', () => {
    const a = generatePlayerAppearance('p-vrana-88', {
      age: 17,
      position: 'RW',
      nationality: 'CZE',
    });
    const b = generatePlayerAppearance('p-vrana-88', {
      age: 17,
      position: 'RW',
      nationality: 'CZE',
    });

    expect(a).toEqual(b);
    expect(computeAppearanceSignature(a)).toBe(computeAppearanceSignature(b));
  });

  it('guarantees zero visual duplicates across 1,600 generated players', () => {
    const used = new Set<string>();
    const positions: PlayerPosition[] = ['LW', 'C', 'RW', 'LD', 'RD', 'G'];

    for (let i = 0; i < 1600; i += 1) {
      const appearance = generatePlayerAppearance(
        `league-player-${i}`,
        {
          age: 16 + (i % 22),
          position: positions[i % positions.length],
          nationality: NATION_CODES[i % NATION_CODES.length],
        },
        used,
      );

      if (positions[i % positions.length] === 'G') {
        expect(appearance.headgear).toBe('goalie-mask');
        expect(appearance.goalieMaskPattern).toBeDefined();
      } else {
        expect(appearance.headgear).not.toBe('goalie-mask');
      }
    }

    expect(used.size).toBe(1600);
  });

  it('respects youth age rules (no gray hair or receding veteran cut on U17 players)', () => {
    for (let i = 0; i < 200; i += 1) {
      const a = generatePlayerAppearance(`u17-${i}`, {
        age: 16,
        position: 'C',
        nationality: 'SWE',
      });
      expect(a.hairStyle).not.toBe('receding-vet');
      expect(a.hairColor).not.toBe('#64748B');
      expect(['clean', 'light-stubble']).toContain(a.facialHair);
    }
  });
});
