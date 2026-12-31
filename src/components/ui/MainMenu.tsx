'use client';

import {
  Award,
  BookOpen,
  Compass,
  Flame,
  Lock,
  Play,
  Settings,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { WORLD_CONFIGS } from '@/config/gameConfig';
import type { GameMode, PlayerProgress, WorldId } from '@/types/game';

interface MainMenuProps {
  progress: PlayerProgress;
  selectedWorld: WorldId;
  onSelectWorld: (worldId: WorldId) => void;
  onStartGame: (mode: GameMode, worldId: WorldId) => void;
  onOpenLeaderboard: () => void;
  onOpenSettings: () => void;
  onOpenIntro: () => void;
  onToggleMute: () => void;
}

const WORLD_IDS: WorldId[] = [1, 2, 3, 4];

export function MainMenu({
  progress,
  selectedWorld,
  onSelectWorld,
  onStartGame,
  onOpenLeaderboard,
  onOpenSettings,
  onOpenIntro,
  onToggleMute,
}: MainMenuProps) {
  const activeWorld = WORLD_CONFIGS[selectedWorld];
  const fragmentsCount = progress.fragmentsCollected.length;

  return (
    <div className="pointer-events-auto fixed inset-0 z-20 flex flex-col justify-between overflow-y-auto p-4 sm:p-6">
      {/* Top Bar */}
      <header className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 rounded-xl border border-[#243B64] bg-[#0B1528]/95 px-4 py-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#F5B82E]/50 bg-[#C81E2B] text-[#F5B82E]">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold tracking-tight text-[#F8FAFC] sm:text-xl">
              Santa’s Mystery Rush
            </h1>
            <p className="text-xs font-medium text-[#F5B82E]">
              Run. Explore. Solve. Save Christmas!
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenIntro}
            className="flex items-center gap-1.5 rounded-lg border border-[#243B64] bg-[#12213C] px-3 py-2 text-xs font-semibold text-[#F8FAFC] transition hover:border-[#F5B82E]"
          >
            <BookOpen className="h-4 w-4 text-[#F5B82E]" />
            <span>Story</span>
          </button>
          <button
            type="button"
            onClick={onOpenLeaderboard}
            className="flex items-center gap-1.5 rounded-lg border border-[#243B64] bg-[#12213C] px-3 py-2 text-xs font-semibold text-[#F8FAFC] transition hover:border-[#F5B82E]"
          >
            <Trophy className="h-4 w-4 text-[#F5B82E]" />
            <span>Leaderboard</span>
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            className="flex items-center gap-1.5 rounded-lg border border-[#243B64] bg-[#12213C] px-3 py-2 text-xs font-semibold text-[#F8FAFC] transition hover:border-[#F5B82E]"
          >
            <Settings className="h-4 w-4 text-[#F8FAFC]" />
            <span className="hidden sm:inline">Settings</span>
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={progress.settings.muted ? 'Unmute audio' : 'Mute audio'}
            className="rounded-lg border border-[#243B64] bg-[#12213C] p-2 text-[#F8FAFC] transition hover:border-[#F5B82E]"
          >
            {progress.settings.muted ? (
              <VolumeX className="h-4 w-4 text-[#C81E2B]" />
            ) : (
              <Volume2 className="h-4 w-4 text-[#0F7B4F]" />
            )}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto my-4 grid w-full max-w-6xl gap-4 lg:grid-cols-12">
        {/* Left Column: Story Mode */}
        <section className="rounded-2xl border border-[#243B64] bg-[#0B1528]/95 p-5 lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Compass className="h-5 w-5 text-[#F5B82E]" />
              <h2 className="text-lg font-bold text-[#F8FAFC]">
                Story Mode: Recover the 4 Fragments
              </h2>
            </div>
            <span className="rounded-full border border-[#F5B82E]/50 bg-[#12213C] px-3 py-1 text-xs font-bold text-[#F5B82E]">
              {fragmentsCount} / 4 Fragments Found
            </span>
          </div>

          {/* World Selector Grid */}
          <div className="mb-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {WORLD_IDS.map((wId) => {
              const cfg = WORLD_CONFIGS[wId];
              const unlocked = wId <= progress.highestUnlockedWorld;
              const completed = progress.completedWorlds.includes(wId);
              const isSelected = selectedWorld === wId;

              return (
                <button
                  key={wId}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => onSelectWorld(wId)}
                  className={`flex flex-col items-start rounded-xl border p-3 text-left transition ${
                    !unlocked
                      ? 'cursor-not-allowed border-[#243B64]/50 bg-[#12213C]/40 opacity-60'
                      : isSelected
                        ? 'border-[#F5B82E] bg-[#12213C]'
                        : 'border-[#243B64] bg-[#12213C]/80 hover:border-[#7DD3FC]'
                  }`}
                >
                  <div className="mb-1 flex w-full items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#F5B82E]">
                      World {wId}
                    </span>
                    {!unlocked ? (
                      <Lock className="h-3.5 w-3.5 text-[#F8FAFC]/50" />
                    ) : completed ? (
                      <Sparkles className="h-3.5 w-3.5 text-[#0F7B4F]" />
                    ) : null}
                  </div>
                  <span className="text-sm font-bold text-[#F8FAFC]">
                    {cfg.name}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Selected World Details */}
          <div className="mb-4 rounded-xl border border-[#243B64] bg-[#12213C] p-4">
            <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-bold text-[#F8FAFC]">
                {activeWorld.subtitle}
              </h3>
              <span className="rounded bg-[#0B1528] px-2 py-0.5 text-xs font-semibold text-[#7DD3FC]">
                ~90s Run + Puzzle
              </span>
            </div>
            <p className="mb-3 text-sm text-[#F8FAFC]/80">
              {activeWorld.description}
            </p>

            {progress.fragmentsCollected.includes(selectedWorld) && (
              <div className="rounded-lg border border-[#0F7B4F] bg-[#0B1528] p-3 text-xs text-[#F8FAFC]">
                <span className="font-bold text-[#F5B82E]">
                  {activeWorld.clueTitle}:{' '}
                </span>
                {activeWorld.clueText}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onStartGame('story', selectedWorld)}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#C81E2B] px-5 py-3.5 text-base font-extrabold text-[#F8FAFC] transition hover:bg-[#DC2626]"
          >
            <Play className="h-5 w-5 fill-current" />
            <span>Play World {selectedWorld}: {activeWorld.name}</span>
          </button>
        </section>

        {/* Right Column: Endless Rush & Case Progress */}
        <section className="flex flex-col justify-between gap-4 lg:col-span-5">
          <div className="rounded-2xl border border-[#243B64] bg-[#0B1528]/95 p-5">
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Flame className="h-5 w-5 text-[#F5B82E]" />
                <h2 className="text-lg font-bold text-[#F8FAFC]">
                  Endless Rush
                </h2>
              </div>
              <span className="rounded bg-[#12213C] px-2.5 py-1 text-xs font-bold text-[#F5B82E]">
                Best: {progress.bestEndlessScore.toLocaleString()}
              </span>
            </div>
            <p className="mb-4 text-sm text-[#F8FAFC]/80">
              Dash through recycled winter tracks with rising speed, power-ups,
              and optional bonus puzzles every 1,000 metres.
            </p>
            <button
              type="button"
              onClick={() => onStartGame('endless', 1)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F7B4F] px-5 py-3.5 text-base font-extrabold text-[#F8FAFC] transition hover:bg-[#15803D]"
            >
              <Play className="h-5 w-5 fill-current" />
              <span>Start Endless Rush</span>
            </button>
          </div>

          <div className="rounded-2xl border border-[#243B64] bg-[#0B1528]/95 p-5">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-[#F5B82E]" />
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#F8FAFC]">
                  Detective Stats & Controls
                </h3>
              </div>
              <span className="text-xs font-semibold text-[#7DD3FC]">
                {progress.achievements.length} / 8 Badges
              </span>
            </div>
            <div className="mb-3 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg border border-[#243B64] bg-[#12213C] p-2">
                <div className="text-sm font-extrabold text-[#F5B82E]">
                  {progress.totalGifts}
                </div>
                <div className="text-[11px] text-[#F8FAFC]/70">Total Gifts</div>
              </div>
              <div className="rounded-lg border border-[#243B64] bg-[#12213C] p-2">
                <div className="text-sm font-extrabold text-[#F5B82E]">
                  {progress.totalPuzzlesSolved}
                </div>
                <div className="text-[11px] text-[#F8FAFC]/70">Puzzles</div>
              </div>
              <div className="rounded-lg border border-[#243B64] bg-[#12213C] p-2">
                <div className="text-sm font-extrabold text-[#F5B82E]">
                  {progress.bestEndlessDistance}m
                </div>
                <div className="text-[11px] text-[#F8FAFC]/70">Best Dist</div>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-[#F8FAFC]/75">
              <strong className="text-[#F8FAFC]">Controls:</strong> A/D or
              Left/Right to switch lanes · Space/Up to Jump · S/Down to Slide ·
              Esc to Pause. Touch buttons &amp; swipes work on mobile.
            </p>
          </div>
        </section>
      </main>

      <footer className="mx-auto w-full max-w-6xl text-center text-xs text-[#F8FAFC]/65">
        {progress.completedWorlds.includes(4)
          ? 'Mystery Solved! You unmasked Jack Frost and saved Christmas!'
          : 'The Shadow Thief split the Magical Gift List into 4 fragments. Recover them all!'}
      </footer>
    </div>
  );
}