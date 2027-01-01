import type { AchievementId, GameSettings, WorldId } from '@/types/game';

export const PALETTE = {
  midnightNavy: '#07132D',
  deepPurple: '#211039',
  cardBg: '#171B3B',
  navyPanel: '#171B3B',
  navyBorder: '#3B366B',
  christmasRed: '#D7193F',
  emeraldGreen: '#008F62',
  gold: '#FFC94A',
  snowWhite: '#F5F7FF',
  neonPurple: '#A855F7',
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
    skyColor: '#132A4F',
    fogColor: '#1C3B6E',
    groundColor: '#E6F0FA',
    trackColor: '#FFFFFF',
    laneLineColor: '#FACC15',
    accentColor: '#F5B82E',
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
    skyColor: '#071B36',
    fogColor: '#0D2D54',
    groundColor: '#D6EEFC',
    trackColor: '#FFFFFF',
    laneLineColor: '#38BDF8',
    accentColor: '#22D3EE',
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
    skyColor: '#4B1659',
    fogColor: '#6D206E',
    groundColor: '#FCE7F3',
    trackColor: '#FFFFFF',
    laneLineColor: '#FDE047',
    accentColor: '#F472B6',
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
    skyColor: '#0B091E',
    fogColor: '#251747',
    groundColor: '#C5C8E0',
    trackColor: '#FFFFFF',
    laneLineColor: '#C084FC',
    accentColor: '#D946EF',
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
  musicVolume: 0.52,
  sfxVolume: 0.75,
  musicEnabled: true,
  sfxEnabled: true,
  muted: false,
  touchControls: 'auto',
  graphicsQuality: 'high',
  endlessAutoWorldSwitch: true,
  endlessWorldDurationMeters: 1000,
};

export const ENDLESS_WORLD_DURATIONS = [500, 1000, 1500, 2000] as const;

/** Returns the 4-world cyclic order starting from the chosen Endless Rush starting world. */
export function getEndlessWorldOrder(startWorld: WorldId): WorldId[] {
  const order: WorldId[] = [];
  for (let i = 0; i < 4; i++) {
    const id = (((startWorld - 1 + i) % 4) + 1) as WorldId;
    order.push(id);
  }
  return order;
}

/** Computes which world should be active at a given Endless Rush distance. */
export function getEndlessWorldForDistance(
  startWorld: WorldId,
  distance: number,
  durationMeters: number,
  autoSwitch: boolean
): WorldId {
  if (!autoSwitch || durationMeters <= 0) {
    return startWorld;
  }
  const step = Math.max(0, Math.floor(distance / durationMeters));
  const offset = step % 4;
  return (((startWorld - 1 + offset) % 4) + 1) as WorldId;
}
