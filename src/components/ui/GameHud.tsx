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
  magnet: { label: 'Magnet', color: 'border-[#F5B82E] text-[#F5B82E]', icon: Magnet },
  speed: { label: 'Boost', color: 'border-[#C81E2B] text-[#FCA5A5]', icon: Zap },
  double_gifts: { label: '2x Gifts', color: 'border-[#0F7B4F] text-[#6EE7B7]', icon: Gift },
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
      ? 'Endless Rush'
      : `World ${hud.worldId}: ${WORLD_CONFIGS[hud.worldId].name}`;

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-3 sm:p-5">
      {/* Top HUD Row */}
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-start justify-between gap-2">
          {/* Score, Distance, Gifts */}
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#243B64] bg-[#0B1528]/90 px-3.5 py-2 text-[#F8FAFC]">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#F5B82E]">
                Score
              </div>
              <div className="text-lg font-extrabold leading-tight">
                {hud.score.toLocaleString()}
              </div>
            </div>
            <div className="h-7 w-px bg-[#243B64]" />
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#7DD3FC]">
                Distance
              </div>
              <div className="text-sm font-bold leading-tight">
                {hud.distance} m
              </div>
            </div>
            <div className="h-7 w-px bg-[#243B64]" />
            <div className="flex items-center gap-1">
              <Gift className="h-4 w-4 text-[#C81E2B]" />
              <span className="text-sm font-bold">{hud.gifts}</span>
            </div>
            <div className="h-7 w-px bg-[#243B64]" />
            <div className="text-xs font-bold text-[#F5B82E]">
              {hud.coins} Coins
            </div>
          </div>

          {/* World, Lives & Actions */}
          <div className="pointer-events-auto flex items-center gap-2">
            <div className="hidden rounded-xl border border-[#243B64] bg-[#0B1528]/90 px-3 py-2 text-xs font-bold text-[#F8FAFC] sm:block">
              {worldName}
            </div>

            <div className="flex items-center gap-1 rounded-xl border border-[#243B64] bg-[#0B1528]/90 px-3 py-2">
              {Array.from({ length: hud.maxLives }).map((_, i) => (
                <Heart
                  key={i}
                  className={`h-4 w-4 ${
                    i < hud.lives
                      ? 'fill-[#C81E2B] text-[#C81E2B]'
                      : 'text-[#243B64]'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Unmute' : 'Mute'}
              className="rounded-xl border border-[#243B64] bg-[#0B1528]/90 p-2.5 text-[#F8FAFC] hover:border-[#F5B82E]"
            >
              {muted ? (
                <VolumeX className="h-4 w-4 text-[#C81E2B]" />
              ) : (
                <Volume2 className="h-4 w-4 text-[#0F7B4F]" />
              )}
            </button>

            <button
              type="button"
              onClick={onPause}
              aria-label="Pause game"
              className="rounded-xl border border-[#243B64] bg-[#0B1528]/90 p-2.5 text-[#F8FAFC] hover:border-[#F5B82E]"
            >
              <Pause className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Story Mode Progress Bar */}
        {hud.mode === 'story' && (
          <div className="mx-auto w-full max-w-md rounded-lg border border-[#243B64] bg-[#0B1528]/90 px-3 py-1.5">
            <div className="mb-1 flex items-center justify-between text-[11px] font-bold text-[#F8FAFC]">
              <span>Fragment Trail ({WORLD_CONFIGS[hud.worldId].name})</span>
              <span className="text-[#F5B82E]">
                {hud.storyTimeRemaining}s to Puzzle
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#12213C]">
              <div
                className="h-full bg-[#F5B82E] transition-all duration-150"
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
                  className={`flex items-center gap-1.5 rounded-full border bg-[#0B1528]/95 px-3 py-1 text-xs font-bold ${meta.color}`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{meta.label}</span>
                  <span className="text-[#F8FAFC]">
                    {p.remaining.toFixed(1)}s
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Center Toast Banner */}
      {hud.toastMessage && (
        <div className="mx-auto rounded-xl border border-[#F5B82E] bg-[#0B1528]/95 px-4 py-2 text-center text-sm font-bold text-[#F5B82E]">
          {hud.toastMessage}
        </div>
      )}

      {/* Bottom: Legend + Mobile Touch Controls */}
      <div className="flex flex-col gap-3">
        {hud.distance < 85 && (
          <div className="mx-auto rounded-lg border border-[#243B64] bg-[#0B1528]/90 px-3 py-1.5 text-center text-xs font-semibold text-[#F8FAFC]/85">
            Jump low red barriers (Space / ↑) · Slide under cyan frost arches (S / ↓)
          </div>
        )}

        {showTouch && hud.phase === 'playing' && (
          <div className="pointer-events-auto flex items-end justify-between gap-4 pb-1">
            <div className="flex gap-2">
              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  onMoveLeft();
                }}
                aria-label="Move Left"
                className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-[#243B64] bg-[#0B1528]/90 text-[#F8FAFC] active:border-[#F5B82E] active:bg-[#12213C]"
              >
                <ArrowLeft className="h-7 w-7" />
              </button>
              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  onMoveRight();
                }}
                aria-label="Move Right"
                className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-[#243B64] bg-[#0B1528]/90 text-[#F8FAFC] active:border-[#F5B82E] active:bg-[#12213C]"
              >
                <ArrowRight className="h-7 w-7" />
              </button>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  onSlide();
                }}
                aria-label="Slide"
                className="flex h-16 w-16 flex-col items-center justify-center rounded-2xl border-2 border-[#243B64] bg-[#0B1528]/90 text-[#7DD3FC] active:border-[#F5B82E] active:bg-[#12213C]"
              >
                <ArrowDown className="h-6 w-6" />
                <span className="text-[10px] font-bold">SLIDE</span>
              </button>
              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  onJump();
                }}
                aria-label="Jump"
                className="flex h-16 w-16 flex-col items-center justify-center rounded-2xl border-2 border-[#F5B82E] bg-[#C81E2B]/90 text-[#F8FAFC] active:bg-[#DC2626]"
              >
                <ArrowUp className="h-6 w-6" />
                <span className="text-[10px] font-bold">JUMP</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}