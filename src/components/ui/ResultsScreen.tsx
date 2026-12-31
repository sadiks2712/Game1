'use client';

import {
  ArrowRight,
  Award,
  CheckCircle2,
  Home,
  RotateCcw,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { ACHIEVEMENTS, WORLD_CONFIGS } from '@/config/gameConfig';
import type { RunResults, WorldId } from '@/types/game';

interface ResultsScreenProps {
  results: RunResults;
  onPlayAgain: () => void;
  onNextWorld: (nextWorldId: WorldId) => void;
  onMainMenu: () => void;
}

export function ResultsScreen({
  results,
  onPlayAgain,
  onNextWorld,
  onMainMenu,
}: ResultsScreenProps) {
  const worldCfg = WORLD_CONFIGS[results.worldId];
  const nextWorldId =
    results.mode === 'story' && results.won && results.worldId < 4
      ? ((results.worldId + 1) as WorldId)
      : null;

  return (
    <div className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center overflow-y-auto bg-[#0B1528]/92 p-4">
      <div className="w-full max-w-lg rounded-2xl border-2 border-[#243B64] bg-[#12213C] p-6 text-[#F8FAFC]">
        {/* Header */}
        <div className="mb-4 text-center">
          <div className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-[#243B64] bg-[#0B1528] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#F5B82E]">
            {results.mode === 'endless'
              ? 'Endless Rush Complete'
              : `${worldCfg.name} · World ${results.worldId}`}
          </div>

          <h2 className="mt-2 text-2xl font-black text-[#F8FAFC]">
            {results.jackFrostRevealed
              ? 'Christmas Saved! Jack Frost Unmasked!'
              : results.won
                ? 'Fragment Recovered!'
                : results.newBestEndless
                  ? 'New Endless Best Score!'
                  : 'Run Finished!'}
          </h2>
        </div>

        {/* Jack Frost Final Reveal Banner */}
        {results.jackFrostRevealed && (
          <div className="mb-4 rounded-xl border-2 border-[#F5B82E] bg-[#0B1528] p-4 text-center">
            <div className="mb-1 flex items-center justify-center gap-2 text-sm font-extrabold text-[#F5B82E]">
              <Sparkles className="h-4 w-4" />
              <span>THE SHADOW THIEF IS JACK FROST!</span>
            </div>
            <p className="text-xs leading-relaxed text-[#F8FAFC]/85">
              {worldCfg.clueText}
            </p>
          </div>
        )}

        {/* Clue & Fragment Card (Worlds 1-3) */}
        {results.fragmentAwarded && !results.jackFrostRevealed && results.clueUnlocked && (
          <div className="mb-4 rounded-xl border border-[#0F7B4F] bg-[#0B1528] p-4">
            <div className="mb-1 flex items-center gap-2 text-sm font-extrabold text-[#6EE7B7]">
              <CheckCircle2 className="h-4 w-4" />
              <span>Fragment {results.worldId}/4 Restored · {worldCfg.clueTitle}</span>
            </div>
            <p className="text-xs leading-relaxed text-[#F8FAFC]/85">
              {results.clueUnlocked}
            </p>
          </div>
        )}

        {/* Stats Grid */}
        <div className="mb-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-xl border border-[#243B64] bg-[#0B1528] p-3 text-center">
            <div className="text-lg font-black text-[#F5B82E]">
              {results.score.toLocaleString()}
            </div>
            <div className="text-[11px] font-semibold text-[#F8FAFC]/70">
              Final Score
            </div>
          </div>
          <div className="rounded-xl border border-[#243B64] bg-[#0B1528] p-3 text-center">
            <div className="text-lg font-black text-[#7DD3FC]">
              {results.distance}m
            </div>
            <div className="text-[11px] font-semibold text-[#F8FAFC]/70">
              Distance
            </div>
          </div>
          <div className="rounded-xl border border-[#243B64] bg-[#0B1528] p-3 text-center">
            <div className="text-lg font-black text-[#FCA5A5]">
              {results.gifts}
            </div>
            <div className="text-[11px] font-semibold text-[#F8FAFC]/70">
              Gifts
            </div>
          </div>
          <div className="rounded-xl border border-[#243B64] bg-[#0B1528] p-3 text-center">
            <div className="text-lg font-black text-[#6EE7B7]">
              {results.puzzlesSolved}
            </div>
            <div className="text-[11px] font-semibold text-[#F8FAFC]/70">
              Puzzles
            </div>
          </div>
        </div>

        {/* Formula Transparency */}
        <p className="mb-4 text-center text-[11px] text-[#F8FAFC]/65">
          Score = {results.distance}m + ({results.coins} coins × 10) + ({results.gifts} gifts × 50) + ({results.puzzlesSolved} puzzles × 200)
        </p>

        {/* Newly Earned Achievements */}
        {results.newlyEarnedAchievements.length > 0 && (
          <div className="mb-4 rounded-xl border border-[#F5B82E]/70 bg-[#0B1528] p-3">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#F5B82E]">
              <Award className="h-4 w-4" />
              <span>Badges Unlocked</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {results.newlyEarnedAchievements.map((id) => (
                <span
                  key={id}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#243B64] bg-[#12213C] px-2.5 py-1 text-xs font-bold text-[#F8FAFC]"
                >
                  <Trophy className="h-3 w-3 text-[#F5B82E]" />
                  {ACHIEVEMENTS[id].title}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col gap-2.5 sm:flex-row">
          {nextWorldId && (
            <button
              type="button"
              onClick={() => onNextWorld(nextWorldId)}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0F7B4F] px-4 py-3 text-sm font-extrabold text-[#F8FAFC] hover:bg-[#15803D]"
            >
              <span>Next: World {nextWorldId}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}

          <button
            type="button"
            onClick={onPlayAgain}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#C81E2B] px-4 py-3 text-sm font-extrabold text-[#F8FAFC] hover:bg-[#DC2626]"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Play Again</span>
          </button>

          <button
            type="button"
            onClick={onMainMenu}
            className="flex items-center justify-center gap-2 rounded-xl border border-[#243B64] bg-[#0B1528] px-4 py-3 text-sm font-bold text-[#F8FAFC] hover:border-[#F5B82E]"
          >
            <Home className="h-4 w-4" />
            <span>Menu</span>
          </button>
        </div>
      </div>
    </div>
  );
}