import type {
  CardVisualSurface,
  ContractType,
  GoalieAttributes,
  GoalieSummaryKey,
  MilestoneEdition,
  PlayerRole,
  SkaterAttributes,
  SkaterSummaryKey,
  TrainingFocus,
} from '../engine/types/player';

export type SupportedLanguage = 'cs' | 'en';
export type CardArtMode = 'combined' | 'radar' | 'jersey';

export interface TranslationDictionary {
  ui: {
    appTitle: string;
    appSubtitle: string;
    phaseBadge: string;
    artModeCombined: string;
    artModeRadar: string;
    artModeJersey: string;
    flipAllCards: string;
    clubAccentLabel: string;
    galleryHeading: string;
    gallerySubheading: string;
    inspectorHeading: string;
    inspectorSubheading: string;
    flipToBack: string;
    flipToFront: string;
    potentialLabel: string;
    contractLabel: string;
    moraleStaminaLabel: string;
    trainingFocusLabel: string;
    unscoutedNotice: string;
    yearsShort: string;
    leftStick: string;
    rightStick: string;
    full24MatrixHeading: string;
    radarProfileHeading: string;
    radarProfileSubheading: string;
    selectCardHint: string;
    filterAll: string;
    filterForwards: string;
    filterDefense: string;
    filterGoalies: string;
  };
  skaterSummaryShort: Record<SkaterSummaryKey, string>;
  skaterGroupNames: Record<SkaterSummaryKey, string>;
  skaterAttributes: Record<keyof SkaterAttributes, string>;
  goalieSummaryShort: Record<GoalieSummaryKey, string>;
  goalieGroupNames: Record<GoalieSummaryKey, string>;
  goalieAttributes: Record<keyof GoalieAttributes, string>;
  roles: Record<PlayerRole, string>;
  surfaces: Record<CardVisualSurface, { label: string; materialNote: string }>;
  milestones: Record<MilestoneEdition, string>;
  contracts: Record<ContractType, string>;
  trainingFocuses: Record<TrainingFocus, string>;
}
