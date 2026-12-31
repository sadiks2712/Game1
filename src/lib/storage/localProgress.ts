'use client';

import { DEFAULT_SETTINGS } from '@/config/gameConfig';
import type {
  AchievementId,
  GameSettings,
  LocalRunRecord,
  PlayerProgress,
  WorldId,
} from '@/types/game';

const STORAGE_KEY = 'santas_mystery_rush_progress_v1';

export function createDefaultProgress(): PlayerProgress {
  return {
    highestUnlockedWorld: 1,
    completedWorlds: [],
    fragmentsCollected: [],
    bestEndlessScore: 0,
    bestEndlessDistance: 0,
    totalScore: 0,
    totalGifts: 0,
    totalPuzzlesSolved: 0,
    achievements: [],
    seenIntro: false,
    recentRuns: [],
    settings: { ...DEFAULT_SETTINGS },
  };
}

export function loadProgress(): PlayerProgress {
  if (typeof window === 'undefined') return createDefaultProgress();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProgress();
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    const base = createDefaultProgress();
    return {
      ...base,
      ...parsed,
      settings: {
        ...DEFAULT_SETTINGS,
        ...(parsed.settings ?? {}),
      },
      completedWorlds: Array.isArray(parsed.completedWorlds)
        ? parsed.completedWorlds
        : [],
      fragmentsCollected: Array.isArray(parsed.fragmentsCollected)
        ? parsed.fragmentsCollected
        : [],
      achievements: Array.isArray(parsed.achievements)
        ? parsed.achievements
        : [],
      recentRuns: Array.isArray(parsed.recentRuns)
        ? parsed.recentRuns.slice(0, 20)
        : [],
    };
  } catch {
    return createDefaultProgress();
  }
}

export function saveProgress(progress: PlayerProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function updateSettingsInProgress(
  current: PlayerProgress,
  settings: GameSettings
): PlayerProgress {
  const next: PlayerProgress = {
    ...current,
    settings,
  };
  saveProgress(next);
  return next;
}

export function recordRunInProgress(
  current: PlayerProgress,
  params: {
    mode: 'story' | 'endless';
    worldId: WorldId;
    won: boolean;
    score: number;
    distance: number;
    gifts: number;
    puzzlesSolved: number;
    fragmentAwarded: boolean;
  }
): {
  next: PlayerProgress;
  newBestEndless: boolean;
  unlockedNextWorld: WorldId | null;
  newlyEarnedAchievements: AchievementId[];
} {
  const completedSet = new Set<WorldId>(current.completedWorlds);
  const fragmentSet = new Set<WorldId>(current.fragmentsCollected);
  const achievementSet = new Set<AchievementId>(current.achievements);
  const newlyEarned: AchievementId[] = [];

  const grantAchievement = (id: AchievementId) => {
    if (!achievementSet.has(id)) {
      achievementSet.add(id);
      newlyEarned.push(id);
    }
  };

  grantAchievement('first_run');

  let highestUnlockedWorld = current.highestUnlockedWorld;
  let unlockedNextWorld: WorldId | null = null;

  if (params.mode === 'story' && params.won) {
    completedSet.add(params.worldId);
    if (params.fragmentAwarded) {
      fragmentSet.add(params.worldId);
    }
    if (params.worldId < 4) {
      const candidate = (params.worldId + 1) as WorldId;
      if (candidate > highestUnlockedWorld) {
        highestUnlockedWorld = candidate;
        unlockedNextWorld = candidate;
      }
    }
    if (params.worldId === 1) grantAchievement('village_hero');
    if (params.worldId === 2) grantAchievement('forest_explorer');
    if (params.worldId === 3) grantAchievement('candy_champion');
    if (params.worldId === 4) grantAchievement('unmask_jack_frost');
  }

  let newBestEndless = false;
  let bestEndlessScore = current.bestEndlessScore;
  let bestEndlessDistance = current.bestEndlessDistance;
  if (params.mode === 'endless') {
    if (params.score > bestEndlessScore) {
      bestEndlessScore = params.score;
      newBestEndless = true;
    }
    if (params.distance > bestEndlessDistance) {
      bestEndlessDistance = params.distance;
    }
    if (params.distance >= 1000) {
      grantAchievement('endless_1000');
    }
  }

  const totalPuzzlesSolved = current.totalPuzzlesSolved + params.puzzlesSolved;
  const totalGifts = current.totalGifts + params.gifts;

  if (totalPuzzlesSolved >= 5) grantAchievement('puzzle_master');
  if (totalGifts >= 25) grantAchievement('gift_hoarder');

  const runRecord: LocalRunRecord = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    mode: params.mode,
    worldId: params.worldId,
    score: params.score,
    distance: params.distance,
    gifts: params.gifts,
    createdAt: new Date().toISOString(),
  };

  const next: PlayerProgress = {
    ...current,
    highestUnlockedWorld,
    completedWorlds: Array.from(completedSet).sort() as WorldId[],
    fragmentsCollected: Array.from(fragmentSet).sort() as WorldId[],
    bestEndlessScore,
    bestEndlessDistance,
    totalScore: current.totalScore + params.score,
    totalGifts,
    totalPuzzlesSolved,
    achievements: Array.from(achievementSet),
    recentRuns: [runRecord, ...current.recentRuns].slice(0, 20),
  };

  saveProgress(next);

  return {
    next,
    newBestEndless,
    unlockedNextWorld,
    newlyEarnedAchievements: newlyEarned,
  };
}
