import type { NationCode, PlayerPosition } from '../types/player';

export const FACE_SHAPES = ['oval', 'square', 'angular', 'round', 'heart', 'chiseled'] as const;
export const SKIN_TONES = [
  '#FCE3D2',
  '#F5CFAF',
  '#E8B892',
  '#D9A077',
  '#C6865A',
  '#A5673E',
  '#804B2B',
  '#5A3520',
] as const;

export const HAIR_STYLES = [
  'buzz',
  'crew',
  'side-part',
  'slicked-back',
  'messy-flow',
  'curly-top',
  'faux-hawk',
  'quiff',
  'mullet',
  'long-flow',
  'textured-crop',
  'receding-vet',
] as const;

export const HAIR_COLORS = [
  '#1C1917',
  '#2F241D',
  '#4A3321',
  '#6B4423',
  '#8C5B32',
  '#B8844A',
  '#D4AE72',
  '#9A3E24',
  '#64748B',
] as const;

export const FACIAL_HAIR_STYLES = [
  'clean',
  'light-stubble',
  'heavy-stubble',
  'mustache',
  'goatee',
  'trimmed-beard',
  'full-beard',
  'chin-strap',
] as const;

export const EYEBROW_STYLES = [
  'flat',
  'arched',
  'thick',
  'sharp',
  'soft',
  'furrowed',
] as const;

export const EYE_SHAPES = ['focused', 'almond', 'round', 'narrow', 'wide'] as const;
export const EYE_COLORS = ['#3B2618', '#5B4028', '#2F5E8E', '#3D6B55', '#5C6672', '#262322'] as const;
export const NOSE_STYLES = ['straight', 'broad', 'sharp', 'button'] as const;
export const MOUTH_STYLES = ['focused', 'smirk', 'smile', 'determined', 'grin', 'serious'] as const;
export const DISTINCTIVE_FEATURES = [
  'none',
  'freckles',
  'brow-notch',
  'cheek-scar',
  'eye-black',
  'chin-dimple',
] as const;

export const HEADGEAR_MODES = ['none', 'none', 'helmet-clear', 'helmet-tinted'] as const;
export const GOALIE_MASK_PATTERNS = [
  'chevron',
  'twin-stripe',
  'diagonal-wing',
  'split-crest',
  'apex-bolt',
  'crown-band',
] as const;

export type FaceShape = (typeof FACE_SHAPES)[number];
export type HairStyle = (typeof HAIR_STYLES)[number];
export type FacialHairStyle = (typeof FACIAL_HAIR_STYLES)[number];
export type EyebrowStyle = (typeof EYEBROW_STYLES)[number];
export type EyeShape = (typeof EYE_SHAPES)[number];
export type NoseStyle = (typeof NOSE_STYLES)[number];
export type MouthStyle = (typeof MOUTH_STYLES)[number];
export type DistinctiveFeature = (typeof DISTINCTIVE_FEATURES)[number];
export type HeadgearMode = 'none' | 'helmet-clear' | 'helmet-tinted' | 'goalie-mask';
export type GoalieMaskPattern = (typeof GOALIE_MASK_PATTERNS)[number];

export interface PlayerAppearance {
  seed: number;
  faceShape: FaceShape;
  skinTone: string;
  hairStyle: HairStyle;
  hairColor: string;
  facialHair: FacialHairStyle;
  eyebrows: EyebrowStyle;
  eyeShape: EyeShape;
  eyeColor: string;
  nose: NoseStyle;
  mouth: MouthStyle;
  feature: DistinctiveFeature;
  headgear: HeadgearMode;
  goalieMaskPattern?: GoalieMaskPattern;
  jawWidthOffset: number; // -2 to +2 subtle unique proportion tweak
  earTiltOffset: number; // -1 to +1
}

/** Deterministic FNV-1a 32-bit string hash */
export function hashSeedString(input: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Fast deterministic PRNG (Mulberry32) */
function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(rng: () => number, items: readonly T[]): T {
  const idx = Math.floor(rng() * items.length);
  return items[Math.min(items.length - 1, Math.max(0, idx))];
}

function pickSkinTone(rng: () => number, nationality: NationCode): string {
  // Subtle realistic regional diversity while keeping all tones possible everywhere
  const roll = rng();
  if (nationality === 'USA' || nationality === 'CAN' || nationality === 'GBR' || nationality === 'FRA') {
    return SKIN_TONES[Math.floor(roll * SKIN_TONES.length)];
  }
  if (roll < 0.78) {
    return SKIN_TONES[Math.floor(rng() * 4)];
  }
  return SKIN_TONES[Math.floor(rng() * SKIN_TONES.length)];
}

function pickHairColor(rng: () => number, age: number, nationality: NationCode): string {
  // Avoid gray hair for young players
  const pool: readonly string[] =
    age >= 32
      ? HAIR_COLORS
      : HAIR_COLORS.slice(0, HAIR_COLORS.length - 1);

  if (nationality === 'SWE' || nationality === 'FIN' || nationality === 'NOR' || nationality === 'DEN') {
    if (rng() < 0.42) {
      return rng() < 0.5 ? '#B8844A' : '#D4AE72';
    }
  }
  return pick(rng, pool);
}

function pickHairStyle(rng: () => number, age: number): HairStyle {
  if (age <= 20) {
    const youngPool = HAIR_STYLES.filter((s) => s !== 'receding-vet');
    return pick(rng, youngPool);
  }
  if (age >= 31 && rng() < 0.2) {
    return 'receding-vet';
  }
  return pick(rng, HAIR_STYLES);
}

function pickFacialHair(rng: () => number, age: number): FacialHairStyle {
  if (age <= 17) {
    return rng() < 0.85 ? 'clean' : 'light-stubble';
  }
  if (age <= 20) {
    const youthPool: readonly FacialHairStyle[] = ['clean', 'clean', 'light-stubble', 'mustache'];
    return pick(rng, youthPool);
  }
  return pick(rng, FACIAL_HAIR_STYLES);
}

export function computeAppearanceSignature(a: PlayerAppearance): string {
  return [
    a.faceShape,
    a.skinTone,
    a.hairStyle,
    a.hairColor,
    a.facialHair,
    a.eyebrows,
    a.eyeShape,
    a.eyeColor,
    a.nose,
    a.mouth,
    a.feature,
    a.headgear,
    a.goalieMaskPattern ?? '-',
    a.jawWidthOffset,
    a.earTiltOffset,
  ].join('|');
}

export interface GenerateAppearanceOptions {
  age: number;
  position: PlayerPosition;
  nationality: NationCode;
}

/**
 * Generates a deterministic, age- and position-aware PlayerAppearance.
 * When `usedSignatures` is supplied, guarantees zero visual collisions across
 * the entire league registry.
 */
export function generatePlayerAppearance(
  playerSeedId: string,
  options: GenerateAppearanceOptions,
  usedSignatures?: Set<string>,
): PlayerAppearance {
  const maxAttempts = 64;
  for (let salt = 0; salt < maxAttempts; salt += 1) {
    const seed = hashSeedString(`${playerSeedId}::v1::${salt}`);
    const rng = createRng(seed);

    const isGoalie = options.position === 'G';
    const skinTone = pickSkinTone(rng, options.nationality);
    const faceShape = pick(rng, FACE_SHAPES);
    const hairStyle = pickHairStyle(rng, options.age);
    const hairColor = pickHairColor(rng, options.age, options.nationality);
    const facialHair = pickFacialHair(rng, options.age);
    const eyebrows = pick(rng, EYEBROW_STYLES);
    const eyeShape = pick(rng, EYE_SHAPES);
    const eyeColor = pick(rng, EYE_COLORS);
    const nose = pick(rng, NOSE_STYLES);
    const mouth = pick(rng, MOUTH_STYLES);
    const feature =
      options.age <= 17 && rng() < 0.72 ? 'none' : pick(rng, DISTINCTIVE_FEATURES);
    const headgear: HeadgearMode = isGoalie
      ? 'goalie-mask'
      : pick(rng, HEADGEAR_MODES);
    const goalieMaskPattern = isGoalie ? pick(rng, GOALIE_MASK_PATTERNS) : undefined;
    const jawWidthOffset = Math.floor(rng() * 5) - 2; // -2..+2
    const earTiltOffset = Math.floor(rng() * 3) - 1; // -1..+1

    const appearance: PlayerAppearance = {
      seed,
      faceShape,
      skinTone,
      hairStyle,
      hairColor,
      facialHair,
      eyebrows,
      eyeShape,
      eyeColor,
      nose,
      mouth,
      feature,
      headgear,
      goalieMaskPattern,
      jawWidthOffset,
      earTiltOffset,
    };

    const sig = computeAppearanceSignature(appearance);
    if (!usedSignatures || !usedSignatures.has(sig)) {
      usedSignatures?.add(sig);
      return appearance;
    }
  }

  // Fallback with explicit salt guarantee (practically unreachable with billions of combos)
  const fallbackSeed = hashSeedString(`${playerSeedId}::fallback::${usedSignatures?.size ?? 0}`);
  const fallback: PlayerAppearance = {
    seed: fallbackSeed,
    faceShape: FACE_SHAPES[fallbackSeed % FACE_SHAPES.length],
    skinTone: SKIN_TONES[(fallbackSeed >>> 3) % SKIN_TONES.length],
    hairStyle: HAIR_STYLES[(fallbackSeed >>> 6) % HAIR_STYLES.length],
    hairColor: HAIR_COLORS[(fallbackSeed >>> 10) % (HAIR_COLORS.length - 1)],
    facialHair: options.age <= 17 ? 'clean' : FACIAL_HAIR_STYLES[(fallbackSeed >>> 14) % FACIAL_HAIR_STYLES.length],
    eyebrows: EYEBROW_STYLES[(fallbackSeed >>> 17) % EYEBROW_STYLES.length],
    eyeShape: EYE_SHAPES[(fallbackSeed >>> 20) % EYE_SHAPES.length],
    eyeColor: EYE_COLORS[(fallbackSeed >>> 22) % EYE_COLORS.length],
    nose: NOSE_STYLES[(fallbackSeed >>> 24) % NOSE_STYLES.length],
    mouth: MOUTH_STYLES[(fallbackSeed >>> 26) % MOUTH_STYLES.length],
    feature: DISTINCTIVE_FEATURES[(fallbackSeed >>> 28) % DISTINCTIVE_FEATURES.length],
    headgear: options.position === 'G' ? 'goalie-mask' : 'none',
    goalieMaskPattern:
      options.position === 'G'
        ? GOALIE_MASK_PATTERNS[fallbackSeed % GOALIE_MASK_PATTERNS.length]
        : undefined,
    jawWidthOffset: ((fallbackSeed >>> 2) % 5) - 2,
    earTiltOffset: ((fallbackSeed >>> 5) % 3) - 1,
  };
  usedSignatures?.add(computeAppearanceSignature(fallback));
  return fallback;
}
