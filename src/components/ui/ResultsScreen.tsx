'use client';

import {
  ArrowRight,
  Award,
  CheckCircle2,
  Flame,
  Gift,
  Home,
  Puzzle,
  RotateCcw,
  Route,
  Skull,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { ACHIEVEMENTS, WORLD_CONFIGS } from '@/config/gameConfig';
import { soundEngine } from '@/lib/audio/soundEngine';
import type { RunResults, WorldId } from '@/types/game';
import {
  BadgeArtwork,
  GameOverFrostIllustration,
  TrophyIllustration,
} from './BadgeArtwork';
import {
  AmbientSnowParticles,
  CountUpValue,
  PineSilhouette,
  SnowCap,
  SnowflakeOrnament,
} from './ThemePrimitives';

interface ResultsScreenProps {
  results: RunResults;
  totalBadgesUnlocked?: number;
  onPlayAgain: () => void;
  onNextWorld: (nextWorldId: WorldId) => void;
  onMainMenu: () => void;
  onOpenAchievements?: () => void;
}

export function ResultsScreen({
  results,
  totalBadgesUnlocked,
  onPlayAgain,
  onNextWorld,
  onMainMenu,
  onOpenAchievements,
}: ResultsScreenProps) {
  const worldCfg = WORLD_CONFIGS[results.worldId];
  const isEndless = results.mode === 'endless';
  const isGameOver = results.mode === 'story' && !results.won;
  const isVictory = results.mode === 'story' && results.won;

  const nextWorldId =
    isVictory && results.worldId < 4
      ? ((results.worldId + 1) as WorldId)
      : null;

  const endlessHeading = results.newBestEndless
    ? 'New Endless Best Score!'
    : results.distance >= 1000
      ? 'North Pole Trailblazer!'
      : 'Glorious Endless Dash!';

  const borderClass = isGameOver
    ? 'border-[#D7193F]/80 shadow-[0_0_40px_rgba(215,25,63,0.28),0_24px_64px_rgba(4,6,22,0.92)]'
    : 'border-[#FFC94A] animate-gold-pulse';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={
        isEndless
          ? 'Endless Rush Complete'
          : isGameOver
            ? 'Game Over'
            : 'Mission Complete'
      }
      className="animate-modal-backdrop pointer-events-auto fixed inset-0 z-30 flex items-center justify-center overflow-y-auto bg-[radial-gradient(circle_at_top,rgba(33,16,57,0.86)_0%,rgba(7,19,45,0.95)_100%)] p-3 backdrop-blur-md sm:p-5"
    >
      <AmbientSnowParticles celebrate={isEndless || isVictory} />

      <div
        className={`animate-modal-card winter-scroll relative my-auto max-h-[94vh] w-full max-w-xl overflow-y-auto rounded-[24px] border-2 bg-[linear-gradient(165deg,rgba(23,27,59,0.96)_0%,rgba(33,16,57,0.97)_55%,rgba(7,19,45,0.99)_100%)] p-5 text-[#F5F7FF] backdrop-blur-xl sm:p-7 ${borderClass}`}
      >
        <SnowCap position="top-left" />
        <SnowCap position="top-right" />
        <PineSilhouette className="pointer-events-none absolute bottom-0 left-3 h-7 w-16 text-[#07132D]/70" />
        <PineSilhouette className="pointer-events-none absolute right-3 bottom-0 h-7 w-16 scale-x-[-1] text-[#07132D]/70" />

        {/* Radial top glow */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 top-0 h-36 rounded-t-[22px] ${
            isGameOver
              ? 'bg-[radial-gradient(ellipse_at_top,rgba(215,25,63,0.22)_0%,transparent_72%)]'
              : 'bg-[radial-gradient(ellipse_at_top,rgba(255,201,74,0.2)_0%,transparent_72%)]'
          }`}
        />

        <div className="relative z-10">
          {/* Top Badge + Illustration + Heading */}
          <div className="mb-5 text-center">
            <div
              className={`mb-3 inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.14em] ${
                isEndless
                  ? 'border-[#FFC94A]/70 bg-[#211039]/90 text-[#FFC94A] shadow-[0_0_14px_rgba(255,201,74,0.25)]'
                  : isGameOver
                    ? 'border-[#D7193F]/70 bg-[#3B0D1E]/90 text-[#FCA5A5] shadow-[0_0_14px_rgba(215,25,63,0.25)]'
                    : 'border-[#008F62]/70 bg-[#062C22]/90 text-[#6EE7B7] shadow-[0_0_14px_rgba(0,143,98,0.25)]'
              }`}
            >
              {isEndless ? (
                <>
                  <Flame className="h-3.5 w-3.5 fill-[#FFC94A] text-[#FFC94A]" />
                  <span>ENDLESS RUSH COMPLETE</span>
                </>
              ) : isGameOver ? (
                <>
                  <Skull className="h-3.5 w-3.5 text-[#FCA5A5]" />
                  <span>GAME OVER · {worldCfg.name.toUpperCase()}</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5 text-[#FFC94A]" />
                  <span>
                    WORLD {results.worldId} · {worldCfg.name.toUpperCase()}
                  </span>
                </>
              )}
            </div>

            {isGameOver ? (
              <GameOverFrostIllustration />
            ) : (
              <TrophyIllustration
                variant={isVictory && !results.jackFrostRevealed ? 'emerald' : 'gold'}
              />
            )}

            <h2
              className={`mt-2 text-2xl font-black tracking-tight sm:text-3xl ${
                isGameOver
                  ? 'bg-gradient-to-r from-[#FCA5A5] via-[#F5F7FF] to-[#FCA5A5] bg-clip-text text-transparent'
                  : 'bg-gradient-to-r from-[#FFC94A] via-[#F5F7FF] to-[#FFC94A] bg-clip-text text-transparent'
              }`}
            >
              {isEndless
                ? endlessHeading
                : results.jackFrostRevealed
                  ? 'Christmas Saved! Jack Frost Unmasked!'
                  : isVictory
                    ? 'Fragment Recovered!'
                    : 'Sleigh Grounded!'}
            </h2>

            <p className="mt-1 text-xs font-medium text-[#F5F7FF]/75 sm:text-sm">
              {isEndless
                ? `Departed from ${worldCfg.name} · ${results.durationSeconds}s adventure`
                : isGameOver
                  ? `The hazards of ${worldCfg.name} stopped your sleigh—ready for another run?`
                  : `Completed ${worldCfg.name} in ${results.durationSeconds}s`}
            </p>
          </div>

          {/* Jack Frost Final Reveal Banner */}
          {results.jackFrostRevealed && (
            <div className="animate-card-rise mb-4 rounded-[18px] border border-[#FFC94A]/70 bg-[#07132D]/85 p-4 text-center shadow-[0_0_24px_rgba(255,201,74,0.2)]">
              <div className="mb-1 flex items-center justify-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#FFC94A] sm:text-sm">
                <Sparkles className="h-4 w-4" />
                <span>THE SHADOW THIEF IS JACK FROST!</span>
              </div>
              <p className="text-xs leading-relaxed text-[#F5F7FF]/85">
                {worldCfg.clueText}
              </p>
            </div>
          )}

          {/* Clue & Fragment Card (Story Worlds 1-3) */}
          {results.fragmentAwarded &&
            !results.jackFrostRevealed &&
            results.clueUnlocked && (
              <div className="animate-card-rise mb-4 rounded-[18px] border border-[#008F62]/75 bg-[#07132D]/85 p-4 shadow-[0_0_20px_rgba(0,143,98,0.18)]">
                <div className="mb-1 flex items-center gap-2 text-xs font-extrabold text-[#6EE7B7] sm:text-sm">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>
                    Fragment {results.worldId}/4 Restored · {worldCfg.clueTitle}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-[#F5F7FF]/85">
                  {results.clueUnlocked}
                </p>
              </div>
            )}

          {/* 4 Colorful Statistic Cards */}
          <div className="mb-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div
              style={{ animationDelay: '60ms' }}
              className="animate-card-rise rounded-[18px] border border-[#FFC94A]/55 bg-[linear-gradient(160deg,rgba(255,201,74,0.16)_0%,rgba(7,19,45,0.88)_100%)] p-3 text-center shadow-[0_8px_20px_rgba(7,19,45,0.55)] transition hover:-translate-y-0.5"
            >
              <Trophy className="mx-auto mb-1 h-4 w-4 text-[#FFC94A]" />
              <div className="text-lg font-black text-[#FFC94A] sm:text-xl">
                <CountUpValue value={results.score} durationMs={900} />
              </div>
              <div className="text-[11px] font-semibold text-[#F5F7FF]/75">
                Final Score
              </div>
            </div>

            <div
              style={{ animationDelay: '120ms' }}
              className="animate-card-rise rounded-[18px] border border-[#A855F7]/55 bg-[linear-gradient(160deg,rgba(168,85,247,0.18)_0%,rgba(7,19,45,0.88)_100%)] p-3 text-center shadow-[0_8px_20px_rgba(7,19,45,0.55)] transition hover:-translate-y-0.5"
            >
              <Route className="mx-auto mb-1 h-4 w-4 text-[#7DD3FC]" />
              <div className="text-lg font-black text-[#7DD3FC] sm:text-xl">
                <CountUpValue value={results.distance} durationMs={800} suffix="m" />
              </div>
              <div className="text-[11px] font-semibold text-[#F5F7FF]/75">
                Distance
              </div>
            </div>

            <div
              style={{ animationDelay: '180ms' }}
              className="animate-card-rise rounded-[18px] border border-[#D7193F]/55 bg-[linear-gradient(160deg,rgba(215,25,63,0.18)_0%,rgba(7,19,45,0.88)_100%)] p-3 text-center shadow-[0_8px_20px_rgba(7,19,45,0.55)] transition hover:-translate-y-0.5"
            >
              <Gift className="mx-auto mb-1 h-4 w-4 text-[#FB7185]" />
              <div className="text-lg font-black text-[#FCA5A5] sm:text-xl">
                <CountUpValue value={results.gifts} durationMs={650} />
              </div>
              <div className="text-[11px] font-semibold text-[#F5F7FF]/75">
                Gifts
              </div>
            </div>

            <div
              style={{ animationDelay: '240ms' }}
              className="animate-card-rise rounded-[18px] border border-[#008F62]/55 bg-[linear-gradient(160deg,rgba(0,143,98,0.20)_0%,rgba(7,19,45,0.88)_100%)] p-3 text-center shadow-[0_8px_20px_rgba(7,19,45,0.55)] transition hover:-translate-y-0.5"
            >
              <Puzzle className="mx-auto mb-1 h-4 w-4 text-[#34D399]" />
              <div className="text-lg font-black text-[#6EE7B7] sm:text-xl">
                <CountUpValue value={results.puzzlesSolved} durationMs={550} />
              </div>
              <div className="text-[11px] font-semibold text-[#F5F7FF]/75">
                Puzzles
              </div>
            </div>
          </div>

          {/* Score Breakdown Transparency */}
          <p className="mb-4 text-center text-[11px] text-[#F5F7FF]/65">
            Score = {results.distance.toLocaleString()}m + ({results.coins} coins × 10) + ({results.gifts} gifts × 50) + ({results.puzzlesSolved} puzzles × 200)
          </p>

          {/* BADGES UNLOCKED Section */}
          {(results.newlyEarnedAchievements.length > 0 || isEndless) && (
            <div className="mb-5 rounded-[18px] border border-[#FFC94A]/55 bg-[#07132D]/82 p-3.5 shadow-[inset_0_1px_0_rgba(245,247,255,0.08)]">
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#FFC94A]">
                  <Award className="h-4 w-4" />
                  <span>Badges Unlocked</span>
                </div>
                {typeof totalBadgesUnlocked === 'number' && (
                  <span className="rounded-full border border-[#A855F7]/45 bg-[#211039] px-2.5 py-0.5 text-[11px] font-bold text-[#F5F7FF]/85">
                    {totalBadgesUnlocked} / 8 Total
                  </span>
                )}
              </div>

              {results.newlyEarnedAchievements.length > 0 ? (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {results.newlyEarnedAchievements.map((id) => (
                    <div
                      key={id}
                      className="flex items-center gap-3 rounded-xl border border-[#FFC94A]/45 bg-[#171B3B]/90 px-3 py-2 shadow-[0_0_14px_rgba(255,201,74,0.16)]"
                    >
                      <BadgeArtwork id={id} unlocked size="sm" />
                      <div className="min-w-0">
                        <div className="truncate text-xs font-extrabold text-[#FFC94A]">
                          {ACHIEVEMENTS[id].title}
                        </div>
                        <div className="line-clamp-1 text-[11px] text-[#F5F7FF]/75">
                          {ACHIEVEMENTS[id].description}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#3B366B]/60 bg-[#171B3B]/65 px-3 py-2.5 text-xs text-[#F5F7FF]/80">
                  <span>
                    No new badges unlocked on this run. Keep chasing milestones!
                  </span>
                  {onOpenAchievements && (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playButtonClick();
                        onOpenAchievements();
                      }}
                      className="rounded-lg border border-[#FFC94A]/50 bg-[#211039] px-2.5 py-1 text-[11px] font-bold text-[#FFC94A] transition hover:border-[#FFC94A]"
                    >
                      View Badges
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col gap-2.5 sm:flex-row">
            {nextWorldId && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playButtonClick();
                  onNextWorld(nextWorldId);
                }}
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl border border-[#6EE7B7]/45 bg-[linear-gradient(180deg,#00A873_0%,#008F62_55%,#006646_100%)] px-4 py-3.5 text-sm font-extrabold text-[#F5F7FF] shadow-[0_8px_22px_rgba(0,143,98,0.45),inset_0_1px_0_rgba(255,255,255,0.28)] transition hover:-translate-y-0.5 hover:brightness-110 active:scale-[0.98]"
              >
                <span>Next: World {nextWorldId}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                soundEngine.playButtonClick();
                onPlayAgain();
              }}
              className="relative flex flex-1 items-center justify-center gap-2 overflow-hidden rounded-2xl border border-[#FCA5A5]/45 bg-[linear-gradient(180deg,#EC244B_0%,#D7193F_55%,#9F1239_100%)] px-5 py-3.5 text-sm font-extrabold tracking-wide text-[#F5F7FF] shadow-[0_10px_26px_rgba(215,25,63,0.48),inset_0_1px_0_rgba(255,255,255,0.3)] transition hover:-translate-y-0.5 hover:brightness-110 active:scale-[0.98] sm:text-base"
            >
              <SnowflakeOrnament className="pointer-events-none absolute left-3 h-5 w-5 text-white/20" />
              <RotateCcw className="h-4 w-4" />
              <span>{isGameOver ? 'Restart' : 'Play Again'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playButtonClick();
                onMainMenu();
              }}
              className="flex items-center justify-center gap-2 rounded-2xl border border-[#A855F7]/45 bg-[#07132D]/80 px-5 py-3.5 text-sm font-bold text-[#F5F7FF] backdrop-blur-md transition hover:-translate-y-0.5 hover:border-[#FFC94A] hover:text-[#FFC94A] active:scale-[0.98]"
            >
              <Home className="h-4 w-4" />
              <span>Menu</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
