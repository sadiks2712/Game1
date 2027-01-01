export type GameMode = 'story' | 'endless';

export type WorldId = 1 | 2 | 3 | 4;

export type GamePhase =
  | 'menu'
  | 'intro'
  | 'playing'
  | 'countdown'
  | 'paused'
  | 'puzzle'
  | 'results';

export type LaneIndex = 0 | 1 | 2;

export type ObstacleKind =
  | 'snowman'
  | 'tree'
  | 'ice_block'
  | 'wood_barrier' // low barrier: jump over
  | 'frost_arch'   // overhead beam: slide under
  | 'moving_hazard';

export type ObstacleActionHint = 'avoid' | 'jump' | 'slide';

export type CollectibleKind = 'coin' | 'gift' | 'mystery' | 'fragment';

export type PowerUpType = 'shield' | 'magnet' | 'speed' | 'double_gifts';

export type PuzzleCategory =
  | 'riddle'
  | 'multiple_choice'
  | 'logic'
  | 'pattern'
  | 'memory';

export type PuzzleDifficulty = 'easy' | 'medium' | 'hard';

export interface Puzzle {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctAnswer: string;
  explanation: string;
  difficulty: PuzzleDifficulty;
  category: PuzzleCategory;
  memoryReveal?: string;
}

export interface PuzzleResponse {
  puzzle: Puzzle;
  source: 'gnani' | 'fallback';
  notice?: string;
}

export interface ActivePowerUpState {
  type: PowerUpType;
  remaining: number;
  duration: number;
}

export interface HudSnapshot {
  phase: GamePhase;
  mode: GameMode;
  worldId: WorldId;
  score: number;
  distance: number;
  coins: number;
  gifts: number;
  puzzlesSolved: number;
  lives: number;
  maxLives: number;
  speed: number;
  storyProgress: number; // 0 to 1
  storyTimeRemaining: number;
  activePowerUps: ActivePowerUpState[];
  hasShield: boolean;
  isInvulnerable: boolean;
  countdownSeconds: number;
  toastMessage: string | null;
  worldTransitionBanner: { worldId: WorldId; worldName: string; subtitle: string } | null;
}

export interface RunResults {
  mode: GameMode;
  worldId: WorldId;
  won: boolean;
  score: number;
  distance: number;
  coins: number;
  gifts: number;
  puzzlesSolved: number;
  durationSeconds: number;
  fragmentAwarded: boolean;
  clueUnlocked: string | null;
  jackFrostRevealed: boolean;
  newBestEndless: boolean;
  unlockedNextWorld: WorldId | null;
  newlyEarnedAchievements: AchievementId[];
}

export type AchievementId =
  | 'first_run'
  | 'village_hero'
  | 'forest_explorer'
  | 'candy_champion'
  | 'unmask_jack_frost'
  | 'endless_1000'
  | 'puzzle_master'
  | 'gift_hoarder';

export interface GameSettings {
  masterVolume: number; // 0..1
  musicVolume: number;  // 0..1
  sfxVolume: number;    // 0..1
  musicEnabled: boolean;
  sfxEnabled: boolean;
  muted: boolean;
  touchControls: 'auto' | 'always' | 'off';
  graphicsQuality: 'high' | 'balanced';
  endlessAutoWorldSwitch: boolean;
  endlessWorldDurationMeters: 500 | 1000 | 1500 | 2000;
}

export interface LocalRunRecord {
  id: string;
  mode: GameMode;
  worldId: WorldId;
  score: number;
  distance: number;
  gifts: number;
  createdAt: string;
}

export interface PlayerProgress {
  highestUnlockedWorld: WorldId;
  completedWorlds: WorldId[];
  fragmentsCollected: WorldId[];
  bestEndlessScore: number;
  bestEndlessDistance: number;
  totalScore: number;
  totalGifts: number;
  totalPuzzlesSolved: number;
  achievements: AchievementId[];
  seenIntro: boolean;
  recentRuns: LocalRunRecord[];
  settings: GameSettings;
}

export interface LeaderboardEntry {
  id: string;
  username: string;
  avatar: string | null;
  bestEndlessScore: number;
  totalScore: number;
  totalGifts: number;
  puzzlesSolved: number;
  levelsCompleted: number;
}
