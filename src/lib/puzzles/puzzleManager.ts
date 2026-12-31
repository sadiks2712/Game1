'use client';

import { FALLBACK_PUZZLE_BANK } from '@/lib/puzzles/puzzleBank';
import { PuzzleSchema } from '@/lib/puzzles/puzzleSchema';
import type {
  Puzzle,
  PuzzleCategory,
  PuzzleDifficulty,
  PuzzleResponse,
} from '@/types/game';

const AI_CATEGORIES: Array<'riddle' | 'multiple_choice'> = [
  'riddle',
  'multiple_choice',
];
const ALL_CATEGORIES: PuzzleCategory[] = [
  'riddle',
  'multiple_choice',
  'logic',
  'pattern',
  'memory',
];

class PuzzleManager {
  private usedIds = new Set<string>();
  private prefetchedAi: PuzzleResponse[] = [];
  private prefetching = false;
  private lastNotice: string | undefined;

  public resetSession(): void {
    this.usedIds.clear();
  }

  public prefetchInBackground(difficulty: PuzzleDifficulty = 'easy'): void {
    if (this.prefetching || this.prefetchedAi.length >= 2) return;
    this.prefetching = true;

    const category =
      AI_CATEGORIES[Math.floor(Math.random() * AI_CATEGORIES.length)];

    void fetch('/api/puzzles/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        category,
        difficulty,
        excludeIds: Array.from(this.usedIds),
      }),
    })
      .then(async (res) => {
        if (!res.ok) return;
        const data = (await res.json()) as PuzzleResponse;
        const parsed = PuzzleSchema.safeParse(data.puzzle);
        if (parsed.success && !this.usedIds.has(parsed.data.id)) {
          this.prefetchedAi.push({
            puzzle: parsed.data,
            source: data.source,
            notice: data.notice,
          });
          if (data.notice) {
            this.lastNotice = data.notice;
          }
        }
      })
      .catch(() => {
        this.lastNotice = 'Using offline puzzle bank (AI unreachable).';
      })
      .finally(() => {
        this.prefetching = false;
      });
  }

  public getNextPuzzle(
    preferredDifficulty: PuzzleDifficulty = 'easy',
    preferAiCategory = false
  ): PuzzleResponse {
    // Rotate across all 5 categories; use AI cache ONLY for riddles & multiple choice
    const targetCategory: PuzzleCategory = preferAiCategory
      ? AI_CATEGORIES[Math.floor(Math.random() * AI_CATEGORIES.length)]
      : ALL_CATEGORIES[Math.floor(Math.random() * ALL_CATEGORIES.length)];

    if (
      (targetCategory === 'riddle' || targetCategory === 'multiple_choice') &&
      this.prefetchedAi.length > 0
    ) {
      const idx = this.prefetchedAi.findIndex(
        (item) => !this.usedIds.has(item.puzzle.id)
      );
      if (idx !== -1) {
        const [item] = this.prefetchedAi.splice(idx, 1);
        this.usedIds.add(item.puzzle.id);
        this.prefetchInBackground(preferredDifficulty);
        return item;
      }
    }

    // Fallback or hand-checked logic/pattern/memory bank
    const bankMatch = this.pickFromFallbackBank(
      targetCategory,
      preferredDifficulty
    );
    this.usedIds.add(bankMatch.id);
    this.prefetchInBackground(preferredDifficulty);

    const isAiCategory =
      bankMatch.category === 'riddle' ||
      bankMatch.category === 'multiple_choice';

    return {
      puzzle: bankMatch,
      source: 'fallback',
      notice: isAiCategory
        ? this.lastNotice ?? 'Using hand-checked holiday puzzle bank.'
        : undefined,
    };
  }

  private pickFromFallbackBank(
    category: PuzzleCategory,
    difficulty: PuzzleDifficulty
  ): Puzzle {
    let candidates = FALLBACK_PUZZLE_BANK.filter(
      (p) => p.category === category && !this.usedIds.has(p.id)
    );
    if (candidates.length === 0) {
      candidates = FALLBACK_PUZZLE_BANK.filter((p) => !this.usedIds.has(p.id));
    }
    if (candidates.length === 0) {
      // Session exhausted all 48 puzzles: reset usedIds and pick fresh
      this.usedIds.clear();
      candidates = FALLBACK_PUZZLE_BANK.filter((p) => p.category === category);
    }

    const diffMatched = candidates.filter((p) => p.difficulty === difficulty);
    const pool = diffMatched.length > 0 ? diffMatched : candidates;
    return pool[Math.floor(Math.random() * pool.length)];
  }
}

export const puzzleManager = new PuzzleManager();
