'use client';

import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Gift,
  Heart,
  Magnet,
  Pause,
  Shield,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { useSyncExternalStore } from 'react';
import { WORLD_CONFIGS } from '@/config/gameConfig';
import { soundEngine } from '@/lib/audio/soundEngine';
import type { HudSnapshot, PowerUpType } from '@/types/game';

interface GameHudProps {
  hud: HudSnapshot;
  muted: boolean;
  touchControlsSetting: 'auto' | 'always' | 'off';
  onPause: () => void;
  onToggleMute: () => void;
  onMoveLeft: () => void;
  onMoveRight: () => void;
  onJump: () => void;
  onSlide: () => void;
}

const POWERUP_META: Record<
  PowerUpType,
  { label: string; color: string; icon: typeof Shield }
> = {
  shield: { label: 'Shield', color: 'border-[#7DD3FC] text-[#7DD3FC]', icon: Shield },
  magnet: { label: 'Magnet', color: 'border-[#FFC94A] text-[#FFC94A]', icon: Magnet },
  speed: { label: 'Boost', color: 'border-[#D7193F] text-[#FCA5A5]', icon: Zap },
  double_gifts: { label: '2x Gifts', color: 'border-[#008F62] text-[#6EE7B7]', icon: Gift },
};

const emptySubscribe = () => () => {};

function getIsTouchSnapshot(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    'ontouchstart' in window || window.matchMedia('(pointer: coarse)').matches
  );
}

export function GameHud({
  hud,
  muted,
  touchControlsSetting,
  onPause,
  onToggleMute,
  onMoveLeft,
  onMoveRight,
  onJump,
  onSlide,
}: GameHudProps) {
  const isTouchDevice = useSyncExternalStore(
    emptySubscribe,
    getIsTouchSnapshot,
    () => false
  );

  const showTouch =
    touchControlsSetting === 'always' ||
    (touchControlsSetting === 'auto' && isTouchDevice);

  const worldName =
    hud.mode === 'endless'
      ? `Endless · ${WORLD_CONFIGS[hud.worldId].name}`
      : `World ${hud.worldId}: ${WORLD_CONFIGS[hud.worldId].name}`;

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-3 sm:p-5">
      {/* Top HUD Row */}
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-start justify-between gap-2">
          {/* Score, Distance, Gifts */}
          <div className="flex flex-wrap items-center gap-2 rounded-[18px] border border-[#FFC94A]/45 bg-[#171B3B]/85 px-3 py-1.5 text-[#F5F7FF] shadow-[0_8px_24px_rgba(7,19,45,0.65)] backdrop-blur-md sm:gap-3 sm:px-4 sm:py-2">
            <div>
              <div className="text-[9px] font-bold uppercase tracking-wider text-[#FFC94A] sm:text-[10px]">
                Score
              </div>
              <div className="text-base font-black leading-tight sm:text-lg">
                {hud.score.toLocaleString()}
              </div>
            </div>
            <div className="h-6 w-px bg-[#A855F7]/35 sm:h-7" />
            <div>
              <div className="text-[9px] font-bold uppercase tracking-wider text-[#7DD3FC] sm:text-[10px]">
                Distance
              </div>
              <div className="text-xs font-bold leading-tight sm:text-sm">
                {hud.distance.toLocaleString()} m
              </div>
            </div>
            <div className="h-6 w-px bg-[#A855F7]/35 sm:h-7" />
            <div className="flex items-center gap-1">
              <Gift className="h-3.5 w-3.5 text-[#D7193F] sm:h-4 sm:w-4" />
              <span className="text-xs font-bold sm:text-sm">{hud.gifts}</span>
            </div>
            <div className="h-6 w-px bg-[#A855F7]/35 sm:h-7" />
            <div className="text-[11px] font-bold text-[#FFC94A] sm:text-xs">
              {hud.coins} Coins
            </div>
          </div>

          {/* World, Lives & Actions */}
          <div className="pointer-events-auto flex items-center gap-2">
            <div className="hidden rounded-[18px] border border-[#A855F7]/45 bg-[#171B3B]/85 px-3.5 py-2 text-xs font-bold text-[#F5F7FF] shadow-[0_8px_24px_rgba(7,19,45,0.65)] backdrop-blur-md sm:block">
              {worldName}
            </div>

            <div className="flex items-center gap-1 rounded-[18px] border border-[#A855F7]/45 bg-[#171B3B]/85 px-3 py-2 shadow-[0_8px_24px_rgba(7,19,45,0.65)] backdrop-blur-md">
              {Array.from({ length: hud.maxLives }).map((_, i) => (
                <Heart
                  key={i}
                  className={`h-4 w-4 transition ${
                    i < hud.lives
                      ? 'fill-[#D7193F] text-[#D7193F] drop-shadow-[0_0_6px_rgba(215,25,63,0.6)]'
                      : 'text-[#3B366B]'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                soundEngine.playButtonClick();
                onToggleMute();
              }}
              aria-label={muted ? 'Unmute' : 'Mute'}
              className="rounded-[18px] border border-[#A855F7]/45 bg-[#171B3B]/85 p-2.5 text-[#F5F7FF] shadow-[0_8px_24px_rgba(7,19,45,0.65)] backdrop-blur-md transition hover:border-[#FFC94A] active:scale-95"
            >
              {muted ? (
                <VolumeX className="h-4 w-4 text-[#D7193F]" />
              ) : (
                <Volume2 className="h-4 w-4 text-[#008F62]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playButtonClick();
                onPause();
              }}
              aria-label="Pause game"
              className="rounded-[18px] border border-[#A855F7]/45 bg-[#171B3B]/85 p-2.5 text-[#F5F7FF] shadow-[0_8px_24px_rgba(7,19,45,0.65)] backdrop-blur-md transition hover:border-[#FFC94A] active:scale-95"
            >
              <Pause className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Story Mode Progress Bar */}
        {hud.mode === 'story' && (
          <div className="mx-auto w-full max-w-md rounded-2xl border border-[#FFC94A]/40 bg-[#171B3B]/88 px-3.5 py-2 backdrop-blur-md">
            <div className="mb-1 flex items-center justify-between text-[11px] font-bold text-[#F5F7FF]">
              <span>Fragment Trail ({WORLD_CONFIGS[hud.worldId].name})</span>
              <span className="text-[#FFC94A]">
                {hud.storyTimeRemaining}s to Puzzle
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#07132D]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#D7193F] via-[#FFC94A] to-[#008F62] transition-all duration-150"
                style={{ width: `${Math.round(hud.storyProgress * 100)}%` }}
              />
            </div>
          </div>
        )}

        {/* Active Power-Up Pills */}
        {hud.activePowerUps.length > 0 && (
          <div className="flex flex-wrap justify-center gap-2">
            {hud.activePowerUps.map((p) => {
              const meta = POWERUP_META[p.type];
              const Icon = meta.icon;
              return (
                <div
                  key={p.type}
                  className={`flex items-center gap-1.5 rounded-full border bg-[#07132D]/90 px-3 py-1 text-xs font-bold backdrop-blur-md ${meta.color}`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{meta.label}</span>
                  <span className="text-[#F5F7FF]">
                    {p.remaining.toFixed(1)}s
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* World Transition Notification Banner (Endless Rush) */}
      {hud.worldTransitionBanner && (
        <div className="animate-modal-card mx-auto flex flex-col items-center rounded-[22px] border-2 border-[#FFC94A] bg-[linear-gradient(165deg,rgba(23,27,59,0.94)_0%,rgba(33,16,57,0.95)_100%)] px-6 py-3 text-center shadow-[0_0_28px_rgba(255,201,74,0.4)] backdrop-blur-md">
          <div className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#A855F7]">
            ENTERING {hud.worldTransitionBanner.worldName.toUpperCase()}
          </div>
          <div className="mt-0.5 text-lg font-black tracking-tight text-[#FFC94A] sm:text-xl">
            World {hud.worldTransitionBanner.worldId}:{' '}
            {hud.worldTransitionBanner.worldName}
          </div>
          <div className="text-xs font-medium text-[#F5F7FF]/85">
            {hud.worldTransitionBanner.subtitle}
          </div>
        </div>
      )}

      {/* Center Toast Banner */}
      {hud.toastMessage && !hud.worldTransitionBanner && (
        <div className="mx-auto rounded-2xl border border-[#FFC94A]/70 bg-[#171B3B]/92 px-4 py-2 text-center text-sm font-bold text-[#FFC94A] shadow-[0_0_18px_rgba(255,201,74,0.28)] backdrop-blur-md">
          {hud.toastMessage}
        </div>
      )}

      {/* Bottom: Legend + Mobile Touch Controls */}
      <div className="flex flex-col gap-3">
        {hud.distance < 85 && (
          <div className="mx-auto rounded-xl border border-[#A855F7]/40 bg-[#07132D]/88 px-3.5 py-1.5 text-center text-xs font-semibold text-[#F5F7FF]/85 backdrop-blur-md">
            Jump low red barriers (Space / ↑) · Slide under cyan frost arches (S / ↓)
          </div>
        )}

        {showTouch && hud.phase === 'playing' && (
          <div className="pointer-events-auto flex items-end justify-between gap-2 pb-1 sm:gap-4">
            <div className="flex gap-1.5 sm:gap-2">
              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  onMoveLeft();
                }}
                aria-label="Move Left"
                className="flex h-14 w-14 items-center justify-center rounded-[18px] border-2 border-[#A855F7]/50 bg-[#171B3B]/88 text-[#F5F7FF] backdrop-blur-md active:scale-95 active:border-[#FFC94A] active:bg-[#211039] sm:h-16 sm:w-16"
              >
                <ArrowLeft className="h-6 w-6 sm:h-7 sm:w-7" />
              </button>
              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  onMoveRight();
                }}
                aria-label="Move Right"
                className="flex h-14 w-14 items-center justify-center rounded-[18px] border-2 border-[#A855F7]/50 bg-[#171B3B]/88 text-[#F5F7FF] backdrop-blur-md active:scale-95 active:border-[#FFC94A] active:bg-[#211039] sm:h-16 sm:w-16"
              >
                <ArrowRight className="h-6 w-6 sm:h-7 sm:w-7" />
              </button>
            </div>

            <div className="flex gap-1.5 sm:gap-2">
              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  onSlide();
                }}
                aria-label="Slide"
                className="flex h-14 w-14 flex-col items-center justify-center rounded-[18px] border-2 border-[#7DD3FC]/55 bg-[#171B3B]/88 text-[#7DD3FC] backdrop-blur-md active:scale-95 active:border-[#FFC94A] active:bg-[#211039] sm:h-16 sm:w-16"
              >
                <ArrowDown className="h-5 w-5 sm:h-6 sm:w-6" />
                <span className="text-[10px] font-bold">SLIDE</span>
              </button>
              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  onJump();
                }}
                aria-label="Jump"
                className="flex h-14 w-14 flex-col items-center justify-center rounded-[18px] border-2 border-[#FFC94A] bg-[linear-gradient(180deg,#EC244B_0%,#D7193F_100%)] text-[#F5F7FF] shadow-[0_6px_18px_rgba(215,25,63,0.45)] active:scale-95 sm:h-16 sm:w-16"
              >
                <ArrowUp className="h-5 w-5 sm:h-6 sm:w-6" />
                <span className="text-[10px] font-bold">JUMP</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
