'use client';

import Image from 'next/image';
import {
  Award,
  BookOpen,
  Clock,
  Compass,
  Flame,
  Gamepad2,
  Gift,
  Lock,
  Play,
  Puzzle,
  Route,
  Settings,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { WORLD_CONFIGS } from '@/config/gameConfig';
import { soundEngine } from '@/lib/audio/soundEngine';
import type { GameMode, PlayerProgress, WorldId } from '@/types/game';
import {
  AmbientSnowParticles,
  PineSilhouette,
  SnowCap,
  SnowflakeOrnament,
} from './ThemePrimitives';

interface MainMenuProps {
  progress: PlayerProgress;
  selectedWorld: WorldId;
  onSelectWorld: (worldId: WorldId) => void;
  onStartGame: (mode: GameMode, worldId: WorldId) => void;
  onOpenEndlessSelector: () => void;
  onOpenLeaderboard: () => void;
  onOpenAchievements: () => void;
  onOpenSettings: () => void;
  onOpenIntro: () => void;
  onToggleMute: () => void;
}

const WORLD_IDS: WorldId[] = [1, 2, 3, 4];

const STORY_WORLD_ACCENTS: Record<
  WorldId,
  { selected: string; badge: string; dot: string }
> = {
  1: {
    selected:
      'border-[#FFC94A] bg-[linear-gradient(180deg,rgba(215,25,63,0.48)_0%,rgba(23,27,59,0.92)_100%)] shadow-[0_0_20px_rgba(255,201,74,0.34)]',
    badge: 'text-[#FFC94A]',
    dot: 'bg-[#FFC94A]',
  },
  2: {
    selected:
      'border-[#7DD3FC] bg-[linear-gradient(180deg,rgba(2,132,199,0.45)_0%,rgba(23,27,59,0.92)_100%)] shadow-[0_0_20px_rgba(125,211,252,0.34)]',
    badge: 'text-[#7DD3FC]',
    dot: 'bg-[#7DD3FC]',
  },
  3: {
    selected:
      'border-[#F472B6] bg-[linear-gradient(180deg,rgba(219,39,119,0.45)_0%,rgba(33,16,57,0.92)_100%)] shadow-[0_0_20px_rgba(244,114,182,0.34)]',
    badge: 'text-[#F9A8D4]',
    dot: 'bg-[#F472B6]',
  },
  4: {
    selected:
      'border-[#A855F7] bg-[linear-gradient(180deg,rgba(168,85,247,0.45)_0%,rgba(33,16,57,0.92)_100%)] shadow-[0_0_20px_rgba(168,85,247,0.38)]',
    badge: 'text-[#D8B4FE]',
    dot: 'bg-[#A855F7]',
  },
};

function TinyPineIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="h-3.5 w-3.5 text-[#7DD3FC]"
      fill="currentColor"
    >
      <path d="M8 1.5L4.2 6.5h2.3L3.5 11h3.3v3.5h2.4V11h3.3l-3-4.5h2.3L8 1.5z" />
    </svg>
  );
}

export function MainMenu({
  progress,
  selectedWorld,
  onSelectWorld,
  onStartGame,
  onOpenEndlessSelector,
  onOpenLeaderboard,
  onOpenAchievements,
  onOpenSettings,
  onOpenIntro,
  onToggleMute,
}: MainMenuProps) {
  const activeWorld = WORLD_CONFIGS[selectedWorld];
  const fragmentsCount = progress.fragmentsCollected.length;
  const worldSubtitleSuffix =
    activeWorld.subtitle.split('·')[1]?.trim() ?? activeWorld.name;

  return (
    <div className="pointer-events-auto fixed inset-0 z-20 flex flex-col justify-between overflow-y-auto px-3 py-4 sm:px-7 sm:py-5">
      {/* Illustrated Winter Night Backdrop */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#07132D]">
        <Image
          src="/images/dashboard-bg.jpg"
          alt=""
          fill
          preload
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(33,16,57,0.2)_0%,rgba(7,19,45,0.62)_100%)]" />
        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#07132D]/75 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#07132D]/65 to-transparent" />

        <AmbientSnowParticles />
      </div>

      {/* Top Header Bar */}
      <header className="mx-auto flex w-full max-w-[1180px] flex-wrap items-center justify-between gap-3 pt-0.5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#FFC94A]/75 bg-[linear-gradient(145deg,#EC244B_0%,#D7193F_55%,#9F1239_100%)] text-[#FFC94A] shadow-[0_0_20px_rgba(255,201,74,0.42),inset_0_1px_0_rgba(255,255,255,0.3)]">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold tracking-tight text-[#F5F7FF] drop-shadow-[0_2px_8px_rgba(7,19,45,0.95)] sm:text-[22px]">
              Santa’s Mystery Rush
            </h1>
            <p className="text-xs font-semibold tracking-wide text-[#FFC94A] drop-shadow-[0_1px_4px_rgba(7,19,45,0.95)]">
              Run. Explore. Solve. Save Christmas!
            </p>
          </div>
        </div>

        <nav className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playButtonClick();
              onOpenIntro();
            }}
            className="flex items-center gap-1.5 rounded-2xl border border-[#A855F7]/45 bg-[#171B3B]/80 px-3 py-2 text-xs font-semibold text-[#F5F7FF] shadow-[0_4px_14px_rgba(7,19,45,0.55),inset_0_1px_0_rgba(245,247,255,0.1)] backdrop-blur-md transition hover:-translate-y-0.5 hover:border-[#FFC94A]/80 hover:bg-[#211039]/90 active:scale-[0.98]"
          >
            <BookOpen className="h-4 w-4 text-[#FFC94A]" />
            <span>Story</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playButtonClick();
              onOpenAchievements();
            }}
            className="flex items-center gap-1.5 rounded-2xl border border-[#A855F7]/45 bg-[#171B3B]/80 px-3 py-2 text-xs font-semibold text-[#F5F7FF] shadow-[0_4px_14px_rgba(7,19,45,0.55),inset_0_1px_0_rgba(245,247,255,0.1)] backdrop-blur-md transition hover:-translate-y-0.5 hover:border-[#FFC94A]/80 hover:bg-[#211039]/90 active:scale-[0.98]"
          >
            <Award className="h-4 w-4 text-[#A855F7]" />
            <span>Badges</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playButtonClick();
              onOpenLeaderboard();
            }}
            className="flex items-center gap-1.5 rounded-2xl border border-[#A855F7]/45 bg-[#171B3B]/80 px-3 py-2 text-xs font-semibold text-[#F5F7FF] shadow-[0_4px_14px_rgba(7,19,45,0.55),inset_0_1px_0_rgba(245,247,255,0.1)] backdrop-blur-md transition hover:-translate-y-0.5 hover:border-[#FFC94A]/80 hover:bg-[#211039]/90 active:scale-[0.98]"
          >
            <Trophy className="h-4 w-4 text-[#FFC94A]" />
            <span>Leaderboard</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playButtonClick();
              onOpenSettings();
            }}
            className="flex items-center gap-1.5 rounded-2xl border border-[#A855F7]/45 bg-[#171B3B]/80 px-3 py-2 text-xs font-semibold text-[#F5F7FF] shadow-[0_4px_14px_rgba(7,19,45,0.55),inset_0_1px_0_rgba(245,247,255,0.1)] backdrop-blur-md transition hover:-translate-y-0.5 hover:border-[#FFC94A]/80 hover:bg-[#211039]/90 active:scale-[0.98]"
          >
            <Settings className="h-4 w-4 text-[#F5F7FF]/90" />
            <span className="hidden sm:inline">Settings</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playButtonClick();
              onToggleMute();
            }}
            aria-label={progress.settings.muted ? 'Unmute audio' : 'Mute audio'}
            className="flex items-center justify-center rounded-2xl border border-[#A855F7]/45 bg-[#171B3B]/80 p-2 text-[#F5F7FF] shadow-[0_4px_14px_rgba(7,19,45,0.55),inset_0_1px_0_rgba(245,247,255,0.1)] backdrop-blur-md transition hover:-translate-y-0.5 hover:border-[#FFC94A]/80 hover:bg-[#211039]/90 active:scale-[0.98]"
          >
            {progress.settings.muted ? (
              <VolumeX className="h-4 w-4 text-[#D7193F]" />
            ) : (
              <Volume2 className="h-4 w-4 text-[#008F62]" />
            )}
          </button>
        </nav>
      </header>

      {/* Main Two-Column Dashboard */}
      <main className="mx-auto my-auto grid w-full max-w-[1140px] items-stretch gap-5 py-4 lg:grid-cols-12">
        {/* Left Column: Story Mode */}
        <section className="animate-card-rise relative flex flex-col justify-between rounded-[22px] border border-[#FFC94A]/60 bg-[linear-gradient(165deg,rgba(23,27,59,0.88)_0%,rgba(33,16,57,0.92)_100%)] p-5 shadow-[0_14px_40px_rgba(7,19,45,0.78),0_0_26px_rgba(255,201,74,0.14),inset_0_1px_0_rgba(245,247,255,0.14)] backdrop-blur-md lg:col-span-7">
          <SnowCap position="top-left" />
          <SnowCap position="top-right" />
          <PineSilhouette className="pointer-events-none absolute bottom-0 left-3 h-7 w-16 text-[#07132D]/60" />
          <PineSilhouette className="pointer-events-none absolute right-3 bottom-0 h-7 w-16 scale-x-[-1] text-[#07132D]/60" />

          <div>
            {/* Story Card Header */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-full border border-[#FFC94A]/60 bg-[#FFC94A]/15 text-[#FFC94A] shadow-[0_0_12px_rgba(255,201,74,0.3)]">
                  <Compass className="h-4 w-4" />
                </div>
                <h2 className="text-[17px] font-bold tracking-tight text-[#F5F7FF] sm:text-[19px]">
                  Story Mode: Recover the 4 Fragments
                </h2>
              </div>
              <span className="rounded-full border border-[#FFC94A]/65 bg-[#07132D]/85 px-3.5 py-1 text-xs font-bold text-[#FFC94A] shadow-[0_0_12px_rgba(255,201,74,0.15)]">
                {fragmentsCount} / 4 Fragments Found
              </span>
            </div>

            {/* 4 World Cards Grid */}
            <div className="mb-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {WORLD_IDS.map((wId) => {
                const cfg = WORLD_CONFIGS[wId];
                const unlocked = wId <= progress.highestUnlockedWorld;
                const completed = progress.completedWorlds.includes(wId);
                const isSelected = selectedWorld === wId;
                const accent = STORY_WORLD_ACCENTS[wId];

                return (
                  <button
                    key={wId}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => {
                      soundEngine.playButtonClick();
                      onSelectWorld(wId);
                    }}
                    className={`group relative flex flex-col overflow-hidden rounded-[18px] border text-left transition-all duration-200 ${
                      !unlocked
                        ? 'cursor-not-allowed border-[#3B366B]/45 bg-[#07132D]/60 opacity-70'
                        : isSelected
                          ? `border-[1.5px] ${accent.selected} -translate-y-0.5`
                          : 'border-[#A855F7]/35 bg-[#07132D]/75 hover:-translate-y-0.5 hover:border-[#FFC94A]/70 hover:bg-[#171B3B]/90'
                    }`}
                  >
                    {/* Compact Preview Thumbnail */}
                    <div className="relative h-14 w-full overflow-hidden border-b border-[#F5F7FF]/10">
                      <Image
                        src={`/images/world-${wId}.jpg`}
                        alt={cfg.name}
                        fill
                        sizes="(max-width: 640px) 45vw, 150px"
                        className={`object-cover transition-transform duration-300 ${
                          unlocked ? 'group-hover:scale-105' : 'grayscale-[55%]'
                        }`}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#07132D]/85 via-transparent to-transparent" />
                      <div className="absolute top-1.5 right-1.5">
                        {!unlocked ? (
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#07132D]/85 text-slate-300">
                            <Lock className="h-3 w-3" />
                          </span>
                        ) : completed ? (
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#008F62] text-[#F5F7FF] shadow">
                            <Sparkles className="h-3 w-3" />
                          </span>
                        ) : null}
                      </div>
                      <span
                        className={`absolute bottom-1 left-2 text-[10px] font-extrabold uppercase tracking-wider ${
                          isSelected
                            ? accent.badge
                            : unlocked
                              ? 'text-[#F5F7FF]/90'
                              : 'text-slate-400'
                        }`}
                      >
                        WORLD {wId}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 px-2.5 py-2">
                      <span
                        className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                          unlocked ? accent.dot : 'bg-slate-500'
                        }`}
                      />
                      <span
                        className={`truncate text-xs font-bold leading-snug sm:text-[13px] ${
                          unlocked ? 'text-[#F5F7FF]' : 'text-slate-300/75'
                        }`}
                      >
                        {cfg.name}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Selected World Preview Panel */}
            <div className="mb-4 rounded-[20px] border border-[#A855F7]/35 bg-[#07132D]/78 p-3.5 shadow-[inset_0_1px_0_rgba(245,247,255,0.06)]">
              <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-stretch">
                <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-2xl border border-[#FFC94A]/35 shadow-[0_6px_18px_rgba(0,0,0,0.45)] sm:h-[104px] sm:w-[192px]">
                  <Image
                    src={`/images/world-${selectedWorld}.jpg`}
                    alt={activeWorld.name}
                    fill
                    sizes="(max-width: 640px) 100vw, 192px"
                    className="object-cover"
                  />
                </div>

                <div className="flex flex-1 flex-col justify-center">
                  <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-[15px] font-bold text-[#F5F7FF] sm:text-base">
                      World {selectedWorld} - {worldSubtitleSuffix}
                    </h3>
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#A855F7]/45 bg-[#211039]/85 px-2.5 py-0.5 text-[11px] font-semibold text-[#D8B4FE]">
                      <Clock className="h-3 w-3 text-[#FFC94A]" />
                      <span>~90s Run + Puzzle</span>
                    </span>
                  </div>
                  <p className="text-[13px] leading-relaxed text-[#F5F7FF]/80">
                    {activeWorld.description}
                  </p>
                </div>
              </div>

              {progress.fragmentsCollected.includes(selectedWorld) && (
                <div className="mt-3 rounded-xl border border-[#008F62]/55 bg-[#07132D]/90 px-3 py-2 text-xs text-[#F5F7FF]">
                  <span className="font-bold text-[#FFC94A]">
                    {activeWorld.clueTitle}:{' '}
                  </span>
                  {activeWorld.clueText}
                </div>
              )}
            </div>
          </div>

          {/* Red Primary CTA Button */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playButtonClick();
              onStartGame('story', selectedWorld);
            }}
            className="relative flex w-full items-center justify-center gap-2 rounded-2xl border border-[#FCA5A5]/45 bg-[linear-gradient(180deg,#EC244B_0%,#D7193F_52%,#9F1239_100%)] px-8 py-3.5 text-sm font-extrabold tracking-wide text-[#F5F7FF] shadow-[0_10px_26px_rgba(215,25,63,0.48),inset_0_1px_0_rgba(255,255,255,0.35)] transition hover:-translate-y-0.5 hover:brightness-110 active:scale-[0.99] sm:gap-2.5 sm:px-12 sm:text-base"
          >
            <SnowCap position="top-left" compact />
            <SnowCap position="top-right" compact />
            <SnowflakeOrnament className="pointer-events-none absolute left-3 hidden h-6 w-6 text-white/25 sm:left-5 sm:block sm:h-7 sm:w-7" />
            <SnowflakeOrnament className="pointer-events-none absolute right-3 hidden h-6 w-6 text-white/25 sm:right-5 sm:block sm:h-7 sm:w-7" />
            <Play className="h-5 w-5 fill-current drop-shadow-sm" />
            <span className="drop-shadow-sm">
              Play World {selectedWorld}: {activeWorld.name}
            </span>
          </button>
        </section>

        {/* Right Column: Endless Rush + Detective Stats & Controls */}
        <section className="flex flex-col justify-between gap-5 lg:col-span-5">
          {/* Endless Rush Card */}
          <div
            style={{ animationDelay: '70ms' }}
            className="animate-card-rise relative rounded-[22px] border border-[#FFC94A]/60 bg-[linear-gradient(165deg,rgba(23,27,59,0.88)_0%,rgba(33,16,57,0.92)_100%)] p-5 shadow-[0_14px_40px_rgba(7,19,45,0.78),0_0_26px_rgba(255,201,74,0.14),inset_0_1px_0_rgba(245,247,255,0.14)] backdrop-blur-md"
          >
            <SnowCap position="top-left" />
            <SnowCap position="top-right" />

            <div className="mb-2.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Flame className="h-5 w-5 fill-[#FFC94A] text-[#FFC94A] drop-shadow-[0_0_8px_rgba(255,201,74,0.5)]" />
                <h2 className="text-[18px] font-bold tracking-tight text-[#F5F7FF] sm:text-[19px]">
                  Endless Rush
                </h2>
              </div>
              <span className="rounded-full border border-[#FFC94A]/65 bg-[#07132D]/85 px-3 py-1 text-xs font-bold text-[#FFC94A] shadow-[0_0_12px_rgba(255,201,74,0.15)]">
                Best: {progress.bestEndlessScore.toLocaleString()}
              </span>
            </div>

            <p className="mb-4 text-[13px] leading-relaxed text-[#F5F7FF]/80">
              Dash through recycled winter tracks with rising speed, power-ups,
              and optional bonus puzzles every 1,000 metres.
            </p>

            <button
              type="button"
              onClick={() => {
                soundEngine.playButtonClick();
                onOpenEndlessSelector();
              }}
              className="relative flex w-full items-center justify-center gap-2.5 rounded-2xl border border-[#6EE7B7]/40 bg-[linear-gradient(180deg,#00A873_0%,#008F62_52%,#006646_100%)] px-5 py-3.5 text-base font-extrabold tracking-wide text-[#F5F7FF] shadow-[0_10px_24px_rgba(0,143,98,0.48),inset_0_1px_0_rgba(255,255,255,0.32)] transition hover:-translate-y-0.5 hover:brightness-110 active:scale-[0.99]"
            >
              <SnowCap position="top-left" compact />
              <SnowCap position="top-right" compact />
              <PineSilhouette className="pointer-events-none absolute bottom-0 left-3 h-5 w-12 text-[#06351A]/55" />
              <PineSilhouette className="pointer-events-none absolute right-3 bottom-0 h-5 w-12 scale-x-[-1] text-[#06351A]/55" />
              <Play className="h-5 w-5 fill-current drop-shadow-sm" />
              <span className="drop-shadow-sm">Start Endless Rush</span>
            </button>
          </div>

          {/* Detective Stats & Controls Card */}
          <div
            style={{ animationDelay: '140ms' }}
            className="animate-card-rise relative rounded-[22px] border border-[#FFC94A]/60 bg-[linear-gradient(165deg,rgba(23,27,59,0.88)_0%,rgba(33,16,57,0.92)_100%)] p-5 shadow-[0_14px_40px_rgba(7,19,45,0.78),0_0_26px_rgba(255,201,74,0.14),inset_0_1px_0_rgba(245,247,255,0.14)] backdrop-blur-md"
          >
            <SnowCap position="top-left" />
            <SnowCap position="top-right" />

            <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 shrink-0 text-[#FFC94A]" />
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#F5F7FF] sm:text-sm">
                  Detective Stats &amp; Controls
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playButtonClick();
                  onOpenAchievements();
                }}
                className="rounded-full border border-[#FFC94A]/55 bg-[#07132D]/85 px-3 py-1 text-xs font-bold text-[#FFC94A] transition hover:border-[#FFC94A] hover:bg-[#211039]"
              >
                {progress.achievements.length} / 8 Badges →
              </button>
            </div>

            <div className="mb-3.5 grid grid-cols-3 gap-2 sm:gap-2.5">
              <div className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-[#A855F7]/35 bg-[#07132D]/78 px-1.5 py-2 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] sm:flex-row sm:gap-2.5 sm:px-2.5 sm:py-2.5 sm:text-left">
                <Gift className="h-5 w-5 shrink-0 text-[#D7193F] sm:h-6 sm:w-6" />
                <div>
                  <div className="text-sm font-extrabold leading-tight text-[#FFC94A] sm:text-[15px]">
                    {progress.totalGifts}
                  </div>
                  <div className="text-[10px] font-medium text-[#F5F7FF]/75 sm:text-[11px]">
                    Total Gifts
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-[#A855F7]/35 bg-[#07132D]/78 px-1.5 py-2 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] sm:flex-row sm:gap-2.5 sm:px-2.5 sm:py-2.5 sm:text-left">
                <Puzzle className="h-5 w-5 shrink-0 text-[#A855F7] sm:h-6 sm:w-6" />
                <div>
                  <div className="text-sm font-extrabold leading-tight text-[#FFC94A] sm:text-[15px]">
                    {progress.totalPuzzlesSolved}
                  </div>
                  <div className="text-[10px] font-medium text-[#F5F7FF]/75 sm:text-[11px]">
                    Puzzles
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-[#A855F7]/35 bg-[#07132D]/78 px-1.5 py-2 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] sm:flex-row sm:gap-2.5 sm:px-2.5 sm:py-2.5 sm:text-left">
                <Route className="h-5 w-5 shrink-0 text-[#7DD3FC] sm:h-6 sm:w-6" />
                <div>
                  <div className="text-sm font-extrabold leading-tight text-[#FFC94A] sm:text-[15px]">
                    {progress.bestEndlessDistance}m
                  </div>
                  <div className="text-[10px] font-medium text-[#F5F7FF]/75 sm:text-[11px]">
                    Best Dist
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2.5 text-xs leading-relaxed text-[#F5F7FF]/80">
              <Gamepad2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FFC94A]" />
              <p>
                <strong className="font-bold text-[#F5F7FF]">Controls:</strong>{' '}
                A/D or Left/Right to switch lanes · Space/Up to Jump · S/Down to
                Slide · Esc to Pause. Touch buttons &amp; swipes work on mobile.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Bottom Footer */}
      <footer className="mx-auto flex w-full max-w-[1120px] items-center justify-center gap-3 pb-1 text-center text-xs font-medium text-[#F5F7FF]/85 drop-shadow-[0_1px_4px_rgba(7,19,45,0.95)]">
        <div className="hidden h-px w-16 bg-gradient-to-r from-transparent to-white/35 sm:block" />
        <TinyPineIcon />
        <span>
          {progress.completedWorlds.includes(4)
            ? 'Mystery Solved! You unmasked Jack Frost and saved Christmas!'
            : 'The Shadow Thief split the Magical Gift List into 4 fragments. Recover them all!'}
        </span>
        <TinyPineIcon />
        <div className="hidden h-px w-16 bg-gradient-to-l from-transparent to-white/35 sm:block" />
      </footer>
    </div>
  );
}
