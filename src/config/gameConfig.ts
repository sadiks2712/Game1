import type { AchievementId, GameSettings, WorldId } from '@/types/game';

export const PALETTE = {
  midnightNavy: '#0B1528',
  navyPanel: '#12213C',
  navyBorder: '#243B64',
  christmasRed: '#C81E2B',
  emeraldGreen: '#0F7B4F',
  gold: '#F5B82E',
  snowWhite: '#F8FAFC',
  iceBlue: '#7DD3FC',
} as const;

export const LANE_POSITIONS = [-3.2, 0, 3.2] as const;
export const TRACK_WIDTH = 10.6;
export const SEGMENT_LENGTH = 36;
export const SEGMENT_COUNT = 6;

export const PHYSICS_CONFIG = {
  laneLerpSpeed: 14,
  gravity: -34,
  jumpVelocity: 13.8,
  slideDuration: 0.72,
  santaHitboxWidth: 0.85,
  santaHitboxHeight: 1.75,
  santaSlideHeight: 0.75,
  santaHitboxDepth: 0.8,
  maxLives: 3,
  hitSafetyDuration: 2.0,
  powerUpDuration: 8.0,
  magnetRadius: 6.8,
  speedBoostMultiplier: 1.38,
  countdownSeconds: 3,
} as const;

export const SCORE_CONFIG = {
  perMeter: 1,
  perCoin: 10,
  perGift: 50,
  perPuzzle: 200,
} as const;

export const ENDLESS_CONFIG = {
  baseSpeed: 15.5,
  maxSpeed: 31,
  speedRampPerSecond: 0.14,
  bonusPuzzleIntervalMeters: 1000,
} as const;

export interface WorldConfig {
  id: WorldId;
  name: string;
  subtitle: string;
  description: string;
  durationSeconds: number;
  baseSpeed: number;
  maxSpeed: number;
  skyColor: string;
  fogColor: string;
  groundColor: string;
  trackColor: string;
  laneLineColor: string;
  accentColor: string;
  clueTitle: string;
  clueText: string;
  hasIceHazards: boolean;
  hasMovingHazards: boolean;
  puzzleDifficulty: 'easy' | 'medium' | 'hard';
}

export const WORLD_CONFIGS: Record<WorldId, WorldConfig> = {
  1: {
    id: 1,
    name: 'Snowy Village',
    subtitle: 'World 1 · The Workshop Trail',
    description: 'Master lanes, jumps, and slides past snowmen and workshop fences to uncover the first clue.',
    durationSeconds: 90,
    baseSpeed: 15.0,
    maxSpeed: 19.5,
    skyColor: '#0B1528',
    fogColor: '#132444',
    groundColor: '#E2EDF8',
    trackColor: '#1B2D4F',
    laneLineColor: '#F5B82E',
    accentColor: '#C81E2B',
    clueTitle: 'Clue #1: Glacial Footprints',
    clueText:
      'Crystalline footprints freeze the cobblestones solid—yet no snowman walks with heeled winter boots.',
    hasIceHazards: false,
    hasMovingHazards: false,
    puzzleDifficulty: 'easy',
  },
  2: {
    id: 2,
    name: 'Frozen Forest',
    subtitle: 'World 2 · Whispering Pines',
    description: 'Dodge jagged ice blocks and low frost arches hidden among snow-laden evergreens.',
    durationSeconds: 90,
    baseSpeed: 17.5,
    maxSpeed: 22.5,
    skyColor: '#091B2C',
    fogColor: '#10314A',
    groundColor: '#D2EBFA',
    trackColor: '#163854',
    laneLineColor: '#7DD3FC',
    accentColor: '#0F7B4F',
    clueTitle: 'Clue #2: Frosted Crest',
    clueText:
      'An icicle carved with a jagged snowflake monogram points deeper north—signed with a flourish: "J.F."',
    hasIceHazards: true,
    hasMovingHazards: false,
    puzzleDifficulty: 'medium',
  },
  3: {
    id: 3,
    name: 'Candy Kingdom',
    subtitle: 'World 3 · Peppermint Vaults',
    description: 'Navigate moving peppermint hazards and raid bonus gift vaults across frosted sugar bridges.',
    durationSeconds: 90,
    baseSpeed: 19.5,
    maxSpeed: 25.0,
    skyColor: '#1C102B',
    fogColor: '#2B1842',
    groundColor: '#FCE7F3',
    trackColor: '#3B1D4A',
    laneLineColor: '#F5B82E',
    accentColor: '#E11D48',
    clueTitle: 'Clue #3: Echoing Chill',
    clueText:
      'The sugarplum guards heard a cold chuckle: "Warmth and cheer are overrated—winter belongs to frost alone!"',
    hasIceHazards: true,
    hasMovingHazards: true,
    puzzleDifficulty: 'medium',
  },
  4: {
    id: 4,
    name: 'Shadow Castle',
    subtitle: 'World 4 · Citadel of Rime',
    description: 'Brave the fastest gauntlet of moving barriers and ice traps to unmask the Shadow Thief!',
    durationSeconds: 90,
    baseSpeed: 21.5,
    maxSpeed: 27.5,
    skyColor: '#070B16',
    fogColor: '#12182D',
    groundColor: '#CBD5E1',
    trackColor: '#161E35',
    laneLineColor: '#A78BFA',
    accentColor: '#F5B82E',
    clueTitle: 'Final Reveal: Jack Frost Unmasked!',
    clueText:
      'At the heart of Shadow Castle, Jack Frost drops the final fragment of Santa’s Magical Gift List. With all four fragments restored, Christmas is saved!',
    hasIceHazards: true,
    hasMovingHazards: true,
    puzzleDifficulty: 'hard',
  },
};

export const ACHIEVEMENTS: Record<
  AchievementId,
  { title: string; description: string }
> = {
  first_run: {
    title: 'Sleigh Starter',
    description: 'Complete your first run in any mode.',
  },
  village_hero: {
    title: 'Village Guardian',
    description: 'Recover Fragment 1 in Snowy Village.',
  },
  forest_explorer: {
    title: 'Frost Tracker',
    description: 'Recover Fragment 2 in Frozen Forest.',
  },
  candy_champion: {
    title: 'Sugarplum Sprinter',
    description: 'Recover Fragment 3 in Candy Kingdom.',
  },
  unmask_jack_frost: {
    title: 'Mystery Solved!',
    description: 'Complete World 4 and unmask Jack Frost.',
  },
  endless_1000: {
    title: 'North Pole Marathon',
    description: 'Travel 1,000 metres in a single Endless Rush run.',
  },
  puzzle_master: {
    title: 'Holiday Detective',
    description: 'Solve 5 or more puzzles across your adventures.',
  },
  gift_hoarder: {
    title: 'Jolly Collector',
    description: 'Collect 25 or more gift boxes across runs.',
  },
};

export const DEFAULT_SETTINGS: GameSettings = {
  masterVolume: 0.85,
  musicVolume: 0.48,
  sfxVolume: 0.72,
  muted: false,
  touchControls: 'auto',
  graphicsQuality: 'high',
};
